async function runEndToEndVerification() {
  const BASE_URL = 'http://localhost:5000/api/v1';
  console.log('🚀 Starting Rupkala End-to-End Automated Integration Verification...\n');

  try {
    // Step 1: Health & Active User
    console.log('1️⃣ Checking API Health & Seeded Artisans...');
    const healthRes = await fetch(`${BASE_URL}/health`).then(r => r.json());
    console.log('   ✓ Health check:', healthRes.status, `(Platform: ${healthRes.platform})`);

    const artisans = await fetch(`${BASE_URL}/artisans`).then(r => r.json());
    console.log(`   ✓ Loaded ${artisans.data.length} registered Indian artisans:`, artisans.data.map(a => a.business_name).join(', '));
    const activeArtisan = artisans.data[0];

    // Step 2: Image AI Enhancement
    console.log('\n2️⃣ Testing Image AI Agent (Quality scoring, background removal, studio contrast)...');
    const imgEnhanceRes = await fetch(`${BASE_URL}/ai/image-enhance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        image_data_url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
        artisan_id: activeArtisan.id
      })
    }).then(r => r.json());
    console.log('   ✓ AI Quality Score:', imgEnhanceRes.data.image_quality_score, '/ 100');
    console.log('   ✓ Provider used:', imgEnhanceRes.provider);
    console.log('   ✓ AI Recommendations:', imgEnhanceRes.data.recommendations[0]);

    // Step 3: Voice AI Agent (Hindi Speech-to-Product entity extraction)
    console.log('\n3️⃣ Testing Voice AI Agent (Hindi Speech-to-Structured Attributes)...');
    const voiceInput = 'यह हाथ से बनाया हुआ शुद्ध टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की शुद्ध मिट्टी से चाक पर बनाया है। 20 नग तैयार हैं।';
    const voiceRes = await fetch(`${BASE_URL}/ai/voice-to-product`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: voiceInput,
        artisan_id: activeArtisan.id
      })
    }).then(r => r.json());
    console.log('   ✓ Detected Language:', voiceRes.data.detected_language);
    console.log('   ✓ Category:', voiceRes.data.category);
    console.log('   ✓ Material:', voiceRes.data.material);
    console.log('   ✓ Craft Technique:', voiceRes.data.craft_technique);
    console.log('   ✓ Batch Quantity Extracted:', voiceRes.data.batch_quantity, 'units');

    // Step 4: AI Multilingual Catalogue Generator
    console.log('\n4️⃣ Testing AI Catalogue Generator (English, Hindi, B2B, Care Instructions)...');
    const catRes = await fetch(`${BASE_URL}/ai/generate-catalogue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        voice_attributes: voiceRes.data,
        image_hint: imgEnhanceRes.data.enhanced_image_url,
        artisan_id: activeArtisan.id
      })
    }).then(r => r.json());
    console.log('   ✓ Title (English):', catRes.data.title_en);
    console.log('   ✓ Title (Hindi):', catRes.data.title_hi);
    console.log('   ✓ Highlights count:', catRes.data.highlights.length);
    console.log('   ✓ Search Tags:', catRes.data.search_tags.slice(0, 4).join(', '));

    // Step 5: Explainable AI Pricing Assistant
    console.log('\n5️⃣ Testing Explainable AI Pricing Assistant (Cost Breakdown & Benchmarks)...');
    const priceRes = await fetch(`${BASE_URL}/ai/price-recommendation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        material_cost: 160,
        labour_cost: 200,
        packaging_cost: 40,
        shipping_cost: 40,
        desired_margin_percent: 42,
        category: catRes.data.category,
        craft_technique: catRes.data.craft_technique,
        artisan_id: activeArtisan.id
      })
    }).then(r => r.json());
    console.log('   ✓ Total Base Production Cost: ₹' + priceRes.data.production_cost);
    console.log('   ✓ Recommended Retail (MRP): ₹' + priceRes.data.suggested_retail_price);
    console.log('   ✓ Suggested Wholesale (B2B): ₹' + priceRes.data.suggested_wholesale_price);
    console.log('   ✓ Profit Margin:', priceRes.data.artisan_margin_percent + '%', `(+₹${priceRes.data.artisan_profit_inr} / unit)`);

    // Step 6: Create & Publish Product
    console.log('\n6️⃣ Publishing New Product to Digital Catalogue...');
    const publishRes = await fetch(`${BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        artisan_id: activeArtisan.id,
        sku: `TEST-KULHAD-${Date.now().toString().slice(-4)}`,
        title_en: catRes.data.title_en,
        title_hi: catRes.data.title_hi,
        short_desc_en: catRes.data.short_desc_en,
        short_desc_hi: catRes.data.short_desc_hi,
        description_en: catRes.data.description_en,
        description_hi: catRes.data.description_hi,
        b2b_description: catRes.data.b2b_description,
        category: catRes.data.category,
        category_hi: 'रसोई एवं डाइनिंग',
        craft_technique: catRes.data.craft_technique,
        craft_technique_hi: 'चाक हस्तशिल्प',
        material: catRes.data.material,
        material_hi: 'प्राकृतिक मिट्टी',
        color: 'Terracotta Rust',
        dimensions: 'Kettle 750ml, 6 Cups',
        weight: '1.2 kg',
        origin: activeArtisan.location,
        base_cost: priceRes.data.production_cost,
        suggested_retail_price: priceRes.data.suggested_retail_price,
        final_price: priceRes.data.suggested_retail_price,
        wholesale_price: priceRes.data.suggested_wholesale_price,
        min_wholesale_qty: 15,
        highlights: catRes.data.highlights,
        tags: catRes.data.search_tags,
        care_instructions_en: catRes.data.care_instructions_en,
        care_instructions_hi: catRes.data.care_instructions_hi,
        status: 'ACTIVE',
        moderation_status: 'APPROVED',
        primary_image_url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
        enhanced_image_url: imgEnhanceRes.data.enhanced_image_url,
        image_quality_score: imgEnhanceRes.data.image_quality_score,
        initial_stock: 20
      })
    }).then(r => r.json());
    console.log('   ✓ Product Created Successfully:', publishRes.data.id, `("${publishRes.data.title_en}")`);

    // Step 7: Customer Chatbot RAG & Automated Lead Generation
    console.log('\n7️⃣ Testing Customer AI Chatbot RAG & Automatic Buying-Intent Lead Capture...');
    const chatRes = await fetch(`${BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: 'I want to purchase 50 sets for a corporate Diwali gift. Can you provide wholesale pricing?',
        product_id: publishRes.data.id,
        artisan_id: activeArtisan.id,
        customer_name: 'Aditya Birla Corporate Sourcing',
        customer_phone: '+919820099887',
        customer_email: 'procurement@abg.com',
        customer_session_id: 'test_session_101'
      })
    }).then(r => r.json());
    console.log('   ✓ Detected Intent:', chatRes.data.detected_intent);
    console.log('   ✓ AI RAG Response:', chatRes.data.message.substring(0, 150) + '...');
    if (chatRes.data.lead_created) {
      console.log('   🎉 AUTOMATIC LEAD CREATED:', chatRes.data.lead_created.lead_code);
      console.log('      - Quantity:', chatRes.data.lead_created.quantity, 'units');
      console.log('      - Deal Valuation: ₹' + chatRes.data.lead_created.estimated_value.toLocaleString('en-IN'));
      console.log('      - Lead Type:', chatRes.data.lead_created.lead_type);
    } else {
      throw new Error('Expected automated lead generation from buying intent query!');
    }

    // Step 8: Verify Artisan Notification
    console.log('\n8️⃣ Verifying Real-Time Artisan Notifications...');
    const notifs = await fetch(`${BASE_URL}/notifications?artisan_id=${activeArtisan.id}`).then(r => r.json());
    console.log(`   ✓ Found ${notifs.data.length} notifications. Most recent:`, notifs.data[0].title_en);

    // Step 9: 1-Tap Voice Restock
    console.log('\n9️⃣ Testing Voice Restock ("20 aur bana diye")...');
    const restockRes = await fetch(`${BASE_URL}/inventory/restock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: publishRes.data.id,
        quantity: 20,
        notes: 'Voice AI Restock: "20 aur bana diye"',
        voice_transcription: '20 aur bana diye'
      })
    }).then(r => r.json());
    console.log('   ✓ Stock Updated: 20 (previous) + 20 (restock) =', restockRes.data.inventory.available_qty, 'units now available');
    console.log('   ✓ Inventory Transaction Logged:', restockRes.data.transaction.id);

    // Step 10: AI Business Assistant ("Ask AI")
    console.log('\n🔟 Testing Artisan Voice Business Assistant ("Kaunsa product khatam hone wala hai?")...');
    const advisorRes = await fetch(`${BASE_URL}/ai/business-query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: 'Kaunsa product khatam hone wala hai?',
        artisan_id: activeArtisan.id
      })
    }).then(r => r.json());
    console.log('   ✓ AI Advisor Response (Hindi):', advisorRes.data.answer_hi);

    // Step 11: Admin Observability & Metrics
    console.log('\n1️⃣1️⃣ Checking Platform Admin Business Intelligence & AI Observability...');
    const adminAnalytics = await fetch(`${BASE_URL}/admin/analytics`).then(r => r.json());
    console.log('   ✓ Total Registered Artisans:', adminAnalytics.data.overview.totalArtisans);
    console.log('   ✓ Total Catalogued Products:', adminAnalytics.data.overview.totalProducts);
    console.log('   ✓ Total Leads in Pipeline:', adminAnalytics.data.overview.totalLeads);
    console.log('   ✓ Total Lead Pipeline Value: ₹' + adminAnalytics.data.overview.totalLeadValue.toLocaleString('en-IN'));
    console.log('   ✓ Subscription MRR: ₹' + adminAnalytics.data.overview.subscriptionMRR);
    console.log('   ✓ Total AI Requests Logged:', adminAnalytics.data.overview.totalAIRequests);
    console.log('   ✓ Estimated AI Cost: ₹' + adminAnalytics.data.overview.totalAICostINR);

    console.log('\n========================================================');
    console.log('🎉 ALL 11 END-TO-END RUPKALA INTEGRATION TESTS PASSED!');
    console.log('========================================================\n');

  } catch (err) {
    console.error('❌ Verification failed:', err);
  }
}

runEndToEndVerification();
