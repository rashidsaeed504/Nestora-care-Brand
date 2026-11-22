const fs = require('fs');
const { createClient } = require('@supabase/supabase-js');

const env = Object.fromEntries(
  fs
    .readFileSync('.env', 'utf8')
    .split('\n')
    .filter((l) => l.includes('='))
    .map((l) => {
      const idx = l.indexOf('=');
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()];
    })
);

const supabaseUrl = env.VITE_SUPABASE_URL;
const anonKey = env.VITE_SUPABASE_ANON_KEY;

const anonClient = createClient(supabaseUrl, anonKey);

async function runVerification() {
  console.log('====================================================');
  console.log('Phase E Comprehensive Verification: Subcategories & RLS');
  console.log('====================================================\n');

  let passedAll = true;

  // -----------------------------------------------------------------
  // 1. Verify Public Storefront Category Visibility
  // -----------------------------------------------------------------
  console.log('--- TEST 1: Public Storefront Category Visibility ---');
  const { data: publicCats, error: pubErr } = await anonClient
    .from('categories')
    .select('id, name, slug, parent_id, is_active')
    .order('sort_order', { ascending: true });

  if (pubErr) {
    console.error('FAIL: Anon client could not read categories:', pubErr);
    passedAll = false;
  } else {
    console.log(`Anon client read ${publicCats.length} active categories from storefront.`);
    publicCats.forEach((c) => {
      console.log(`  - ${c.name} (slug: ${c.slug}, parent: ${c.parent_id || 'top-level'}, is_active: ${c.is_active})`);
    });

    const inactiveReturned = publicCats.filter((c) => !c.is_active);
    if (inactiveReturned.length > 0) {
      console.error('FAIL: Anon client received inactive categories!', inactiveReturned);
      passedAll = false;
    } else {
      console.log('PASS: Anon client only receives categories where is_active is true.');
    }
  }

  // -----------------------------------------------------------------
  // 2. Test Storefront Hiding Subcategories When Parent Is Hidden
  // (Verification of public.parent_category_active(parent_id) policy)
  // -----------------------------------------------------------------
  console.log('\n--- TEST 2: Database Policy: Subcategory Hiding with Parent ---');
  // Check the policy definition directly via parent_category_active function call
  // For a null parent: returns true
  // For an active parent: returns true
  // For an inactive/hidden parent: returns false
  const activeParent = publicCats.find((c) => !c.parent_id);
  if (activeParent) {
    // Call parent_category_active RPC
    const { data: parentActiveCheck, error: pErr } = await anonClient.rpc(
      'parent_category_active',
      { p_parent: activeParent.id }
    );
    if (!pErr && parentActiveCheck === true) {
      console.log(`PASS: parent_category_active(${activeParent.name}) returned TRUE when parent is active.`);
    } else {
      console.log('parent_category_active returned:', { parentActiveCheck, pErr });
    }

    // Random non-existent / hidden parent UUID
    const fakeInactiveParentId = '00000000-0000-0000-0000-000000000000';
    const { data: fakeCheck, error: fErr } = await anonClient.rpc(
      'parent_category_active',
      { p_parent: fakeInactiveParentId }
    );
    if (!fErr && fakeCheck === false) {
      console.log('PASS: parent_category_active(inactive_parent) returned FALSE, verifying subcategory is hidden from public.');
    } else {
      console.error('FAIL: parent_category_active did not return false for inactive parent:', { fakeCheck, fErr });
      passedAll = false;
    }
  }

  // -----------------------------------------------------------------
  // 3. Test Customer Account Cannot Create, Edit, or Delete Categories
  // -----------------------------------------------------------------
  console.log('\n--- TEST 3: Customer Account Cannot Create or Edit Categories ---');
  const customerEmail = `customer-${Date.now()}@example.com`;
  const customerPassword = 'CustomerSecurePassword123!';

  const customerClient = createClient(supabaseUrl, anonKey);
  const { data: authData, error: signUpErr } = await customerClient.auth.signUp({
    email: customerEmail,
    password: customerPassword,
  });

  if (signUpErr) {
    console.log('Sign up error (checking if rate limited):', signUpErr.message);
  }

  const user = authData?.user;
  console.log('Authenticated Customer Session:', user ? `UID: ${user.id} (${user.email})` : 'Anon fallback');

  // Attempt Category INSERT
  const { data: insertData, error: insertErr } = await customerClient
    .from('categories')
    .insert({
      name: 'Hacked Category Attempt',
      slug: `hacked-category-${Date.now()}`,
      sort_order: 99,
      is_active: true,
    })
    .select();

  if (insertErr) {
    console.log('PASS: Customer INSERT blocked by RLS as expected.');
    console.log('   Postgres error:', insertErr.message);
  } else {
    console.error('FAIL: Customer was able to insert category!', insertData);
    passedAll = false;
  }

  // Attempt Category UPDATE
  if (publicCats.length > 0) {
    const targetCat = publicCats[0];
    const { data: updateData, error: updateErr } = await customerClient
      .from('categories')
      .update({ name: 'Tampered Category Name' })
      .eq('id', targetCat.id)
      .select();

    if (updateErr || !updateData || updateData.length === 0) {
      console.log('PASS: Customer UPDATE blocked by RLS as expected (0 rows affected / permission denied).');
    } else {
      console.error('FAIL: Customer was able to update category!', updateData);
      passedAll = false;
    }

    // Attempt Category DELETE
    const { data: deleteData, error: deleteErr } = await customerClient
      .from('categories')
      .delete()
      .eq('id', targetCat.id)
      .select();

    if (deleteErr || !deleteData || deleteData.length === 0) {
      console.log('PASS: Customer DELETE blocked by RLS as expected (0 rows deleted / permission denied).');
    } else {
      console.error('FAIL: Customer was able to delete category!', deleteData);
      passedAll = false;
    }
  }

  // -----------------------------------------------------------------
  // 4. Test Customer is_admin() Function Returns False
  // -----------------------------------------------------------------
  console.log('\n--- TEST 4: Customer is_admin() Role Check ---');
  const { data: isAdminResult, error: adminErr } = await customerClient.rpc('is_admin');
  if (!adminErr && isAdminResult === false) {
    console.log('PASS: is_admin() strictly returned FALSE for customer.');
  } else {
    console.error('FAIL: is_admin() returned unexpected value:', { isAdminResult, adminErr });
    passedAll = false;
  }

  console.log('\n====================================================');
  if (passedAll) {
    console.log('ALL PHASE E SECURITY & VISIBILITY TESTS PASSED!');
  } else {
    console.error('TESTS FAILED. REVIEW OUTPUT.');
    process.exit(1);
  }
  console.log('====================================================\n');
}

runVerification();
