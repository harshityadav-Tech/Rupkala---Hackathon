import dotenv from 'dotenv';
dotenv.config();
import { catalogueGenerator } from '../server/ai/catalogueGenerator';

async function testCatalogueEndpoint() {
  console.log('Testing catalogueGenerator with terracotta tea set...');
  const res = await catalogueGenerator.generateCatalogue({
    category: 'Kitchen & Dining',
    craft_technique: 'Wheel-Thrown Terracotta',
    material: 'Pure River Terracotta Clay',
    origin: 'Khurja',
    artisan_notes: 'यह हाथ से बनाया हुआ शुद्ध टेराकोटा चाय सेट है। इसमें 6 कुल्हड़ और 1 केतली है। हमने खुर्जा की शुद्ध मिट्टी से चाक पर बनाया है। 20 नग तैयार हैं।'
  });

  console.log('--- GENERATED CATALOGUE RESULT ---');
  console.log('Title (EN):', res.title_en);
  console.log('Title (HI):', res.title_hi);
  console.log('Description (EN):', res.description_en);
  console.log('Description (HI):', res.description_hi);
  console.log('Highlights:', res.highlights);
  console.log('Confidence Score:', res.confidence_score);
  console.log('Uncertain Fields:', res.uncertain_fields);
}

testCatalogueEndpoint().catch(console.error);
