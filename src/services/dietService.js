const DIET_RECOMMENDATIONS = {
  'No DR': {
    focus: [
      'High-fiber foods like oats, barley, quinoa, and legumes',
      'Plenty of leafy greens (spinach, kale, fenugreek leaves)',
      'Colourful vegetables rich in carotenoids (carrot, bell peppers, pumpkin)',
      'Low-glycaemic fruits such as berries, guava, apple, pear',
      'Lean protein sources (lentils, chickpeas, tofu, grilled fish)',
      'Healthy fats from nuts (almonds, walnuts) and seeds (chia, flaxseed)',
    ],
    limit: [
      'Refined carbs (white bread, maida-based snacks)',
      'Sugar-sweetened beverages and packaged juices',
      'Deep-fried snacks and trans fats',
      'High-sodium packaged foods',
    ],
  },
  'Mild NPDR': {
    focus: [
      'Complex carbohydrates paired with protein to stabilize glucose',
      'Omega-3 rich foods (salmon, sardines, flaxseed oil)',
      'Vitamin C rich produce (amla, oranges, kiwi) to support capillaries',
      'Hydrating soups with vegetables and millet',
    ],
    limit: [
      'Sugary desserts and sweetmeats',
      'Full-fat dairy and processed cheese',
      'Packaged breakfast cereals high in sugar',
    ],
  },
  'Moderate NPDR': {
    focus: [
      'Low-sodium, heart-protective meals (steamed vegetables, dal, brown rice)',
      'Besan, ragi, and bajra rotis instead of refined flour',
      'Turmeric, cinnamon, and fenugreek to support metabolic control',
      'Plenty of water and herbal teas (hibiscus, chamomile)',
    ],
    limit: [
      'Processed meats and smoked foods',
      'Sugary breakfast beverages (sweetened tea/coffee)',
      'Excess oil and ghee; limit to 3 tsp per day',
    ],
  },
  'Severe NPDR': {
    focus: [
      'Small, frequent meals to avoid glucose spikes',
      'Protein-rich breakfasts (sprouts chaat, paneer bhurji with millets)',
      'Magnesium-rich foods (pumpkin seeds, spinach, black beans)',
      'Vitamin D through sunlight and fortified foods',
    ],
    limit: [
      'Restaurant gravies laden with butter/cream',
      'Salted pickles and papads',
      'Sugary festival sweets and bakery products',
    ],
  },
  'Proliferative DR': {
    focus: [
      'Dietician-guided meal plans with controlled carbohydrates',
      'Antioxidant-rich smoothies (spinach + avocado + chia)',
      'Adequate lean protein (lentils, tofu, grilled chicken)',
      'High-potassium foods (banana, coconut water) if blood pressure allows',
    ],
    limit: [
      'All packaged snacks with hidden sugars/salt',
      'Sugary syrups, honey, jaggery in excess',
      'Energy drinks and alcohol',
    ],
  },
};

export const buildDietPlan = (stage) => {
  const plan = DIET_RECOMMENDATIONS[stage] || DIET_RECOMMENDATIONS['No DR'];
  return {
    stage,
    focus: plan.focus,
    limit: plan.limit,
  };
};
