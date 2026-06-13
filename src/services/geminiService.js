/**
 * Service to generate personalized cooking to-do lists, meal plans, 
 * grocery lists, and budget feasibility logic using Google Gemini 1.5 Flash.
 */

// Schema matching what we expect from the model or mock generator
const DEFAULT_SCHEMA = {
  breakfast: { name: "", description: "", prepTime: 0, cookTime: 0, steps: [] },
  lunch: { name: "", description: "", prepTime: 0, cookTime: 0, steps: [] },
  dinner: { name: "", description: "", prepTime: 0, cookTime: 0, steps: [] },
  groceryList: [{ name: "", category: "", quantity: "", estimatedCost: 0 }],
  substitutions: [{ original: "", substitute: "", reason: "" }],
  budgetAnalysis: { totalCost: 0, isFeasible: true, statusMessage: "", savingTips: [] }
};

/**
 * Helper to query available models for the given API key
 */
async function getBestModel(apiKey) {
  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const response = await fetch(url);
    if (response.ok) {
      const data = await response.json();
      const models = data.models || [];
      // Filter models that support generateContent and contain "flash" in their name
      const flashModels = models.filter(m => 
        m.supportedGenerationMethods?.includes("generateContent") && 
        m.name?.toLowerCase().includes("flash")
      );
      if (flashModels.length > 0) {
        // Sort to get the latest/best model (e.g., gemini-2.5-flash > gemini-2.0-flash > gemini-1.5-flash)
        flashModels.sort((a, b) => b.name.localeCompare(a.name));
        return flashModels[0].name; // e.g., "models/gemini-2.0-flash"
      }
    }
  } catch (e) {
    console.warn("Failed to list models dynamically:", e);
  }
  return null;
}

/**
 * Helper to try generating content with a specific model
 */
async function tryGenerate(apiKey, modelPath, prompt) {
  const fullModelPath = modelPath.startsWith("models/") ? modelPath : `models/${modelPath}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${fullModelPath}:generateContent?key=${apiKey}`;
  
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: prompt
            }
          ]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json"
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    let errMsg = `Gemini API Error (HTTP ${response.status})`;
    let isNotFound = response.status === 404 || response.status === 400;
    
    try {
      const errJson = JSON.parse(errText);
      if (errJson.error && errJson.error.message) {
        errMsg = errJson.error.message;
        if (/not found|not supported|invalid model|unsupported/i.test(errMsg)) {
          isNotFound = true;
        }
      }
    } catch (e) {
      // ignore JSON parse error
    }
    
    const error = new Error(errMsg);
    error.isNotFound = isNotFound;
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!responseText) {
    throw new Error("Invalid or empty response structure from Gemini API");
  }

  return responseText;
}

/**
 * Call the Gemini API or run the mock fallback generator
 * @param {string} apiKey - Gemini API Key (optional)
 * @param {object} params - Form parameters
 * @param {string} params.dayContext - Schedule description
 * @param {string} params.diet - Dietary preference
 * @param {number} params.budget - Target daily budget
 * @param {number} params.prepTime - Cooking time limit
 */
export async function generateMealPlan(apiKey, params) {
  if (!apiKey || apiKey.trim() === "") {
    // Return mock data for testing/development
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockMealPlan(params));
      }, 1500); // Simulate network latency
    });
  }

  const prompt = `
  You are an expert chef and budget advisor. Generate a structured 1-day meal plan (Breakfast, Lunch, Dinner), an interactive grocery list, a list of ingredient substitutions, and a budget feasibility analysis based on the user's input. All cost calculations and currency values must be in Indian Rupees (INR, ₹).
  
  User Input Details:
  - Day Context (Schedule/Energy): "${params.dayContext}"
  - Dietary Preferences: "${params.diet}"
  - Target Daily Budget: ₹${params.budget} Rupees (INR)
  - Maximum Prep Time per meal: ${params.prepTime} minutes
  
  You MUST return ONLY a JSON object that adheres strictly to the following structure:
  {
    "breakfast": {
      "name": "Name of breakfast dish",
      "description": "Short description of breakfast",
      "prepTime": number, // in minutes
      "cookTime": number, // in minutes
      "steps": ["Step 1...", "Step 2..."]
    },
    "lunch": {
      "name": "Name of lunch dish",
      "description": "Short description of lunch",
      "prepTime": number,
      "cookTime": number,
      "steps": ["Step 1...", "Step 2..."]
    },
    "dinner": {
      "name": "Name of dinner dish",
      "description": "Short description of dinner",
      "prepTime": number,
      "cookTime": number,
      "steps": ["Step 1...", "Step 2..."]
    },
    "groceryList": [
      {
        "name": "Ingredient name",
        "category": "Produce" | "Dairy" | "Pantry" | "Meat/Protein" | "Bakery" | "Other",
        "quantity": "Quantity description (e.g. 2 pieces, 200g)",
        "estimatedCost": number // estimated price in Indian Rupees (INR), e.g. 150
      }
    ],
    "substitutions": [
      {
        "original": "Original ingredient",
        "substitute": "Recommended replacement",
        "reason": "Why use this substitution (dietary, cost-saving, or availability)"
      }
    ],
    "budgetAnalysis": {
      "totalCost": number, // sum of all grocery list items estimatedCost in Rupees
      "isFeasible": boolean, // true if totalCost <= Target Daily Budget, false otherwise
      "statusMessage": "A short comment on the budget feasibility in Rupees. Highlight if it is under/over budget.",
      "savingTips": ["Tip 1...", "Tip 2..."]
    }
  }

  Make sure that:
  1. The meal prep time complies with the requested max prep time of ${params.prepTime} minutes.
  2. The budgetAnalysis totalCost is accurate and reflects the items in the groceryList.
  3. The meals align with the requested dietary restrictions: "${params.diet}".
  4. The meal complexity aligns with the day context: if the user is tired or busy, recommend quick, one-pot or simple meals. If they are hosting or relaxed, recommend something more elaborate.
  `;

  // 1. Try to fetch list of models to see what is available for this key
  let detectedModel = await getBestModel(apiKey);

  // 2. Prepare order of candidate models
  let candidates = [];
  if (detectedModel) {
    candidates.push(detectedModel);
  }
  
  const fallbacks = [
    "models/gemini-2.5-flash",
    "models/gemini-2.0-flash",
    "models/gemini-1.5-flash",
    "models/gemini-1.5-flash-8b",
    "models/gemini-1.5-flash-latest"
  ];
  
  fallbacks.forEach(f => {
    if (!candidates.includes(f)) {
      candidates.push(f);
    }
  });

  // 3. Try each candidate sequentially
  let lastError = null;
  for (const modelPath of candidates) {
    try {
      console.log(`Attempting generation with model: ${modelPath}`);
      const responseText = await tryGenerate(apiKey, modelPath, prompt);
      const parsedPlan = JSON.parse(responseText.trim());
      console.log(`Successfully generated plan using model: ${modelPath}`);
      return validateAndNormalizePlan(parsedPlan);
    } catch (err) {
      console.warn(`Model ${modelPath} failed:`, err.message);
      lastError = err;
      
      // If it's a 404 / model not found or not supported error, continue to the next model candidate
      if (err.isNotFound) {
        continue;
      }
      
      // If it's a key permission or quota limit error, throw it immediately without looping
      throw err;
    }
  }

  // If all candidate models failed
  throw new Error(`All available Gemini models failed. Last error: ${lastError?.message}`);
}

/**
 * Validates and ensures the response has the correct shape
 */
function validateAndNormalizePlan(plan) {
  const normalized = { ...DEFAULT_SCHEMA, ...plan };
  // Perform basic defaults for sub-objects
  normalized.breakfast = { ...DEFAULT_SCHEMA.breakfast, ...plan.breakfast };
  normalized.lunch = { ...DEFAULT_SCHEMA.lunch, ...plan.lunch };
  normalized.dinner = { ...DEFAULT_SCHEMA.dinner, ...plan.dinner };
  normalized.groceryList = Array.isArray(plan.groceryList) ? plan.groceryList : [];
  normalized.substitutions = Array.isArray(plan.substitutions) ? plan.substitutions : [];
  normalized.budgetAnalysis = { ...DEFAULT_SCHEMA.budgetAnalysis, ...plan.budgetAnalysis };
  return normalized;
}

/**
 * High-fidelity fallback mock generator that reacts dynamically to inputs
 */
function getMockMealPlan(params) {
  const isBusy = /busy|work|tired|exhausted|hurry|fast|quick|late/i.test(params.dayContext);
  const isWorkout = /gym|workout|train|active|run|exercise|protein/i.test(params.dayContext);
  const isRelaxed = /relax|chill|weekend|sunday|saturday|friend|host|fun/i.test(params.dayContext);
  
  let meals = {
    vegan: {
      busy: {
        breakfast: {
          name: "Quick Chia Berry Cup",
          description: "A fast, no-cook chia pudding prepared in minutes.",
          prepTime: 5,
          cookTime: 0,
          steps: [
            "Stir chia seeds into almond milk with a drop of maple syrup.",
            "Let sit for 5 minutes until thickened.",
            "Top with fresh berries and sliced almonds."
          ]
        },
        lunch: {
          name: "Spiced Chickpea Salad Wrap",
          description: "Healthy and portable wrap using canned chickpeas.",
          prepTime: 10,
          cookTime: 0,
          steps: [
            "Mash canned chickpeas with tahini, lemon juice, salt, and cumin.",
            "Spread chickpea mash onto a whole wheat tortilla.",
            "Add spinach leaves and shredded carrots, wrap tightly and slice."
          ]
        },
        dinner: {
          name: "One-Pot Garlic Tomato Pasta",
          description: "Comforting, quick cooking pasta cooked in its own rich tomato broth.",
          prepTime: 5,
          cookTime: 12,
          steps: [
            "Slice cherry tomatoes and minced garlic.",
            "Place pasta, tomatoes, garlic, olive oil, and water in a pot.",
            "Bring to boil and cook for 10-12 minutes, stirring occasionally.",
            "Garnish with fresh basil and black pepper."
          ]
        },
        groceries: [
          { name: "Chia seeds", category: "Pantry", quantity: "100g", estimatedCost: 1.80 },
          { name: "Almond milk", category: "Dairy", quantity: "1 Liter", estimatedCost: 2.20 },
          { name: "Fresh berries", category: "Produce", quantity: "1 pack", estimatedCost: 3.50 },
          { name: "Canned chickpeas", category: "Pantry", quantity: "1 can", estimatedCost: 1.10 },
          { name: "Whole wheat tortillas", category: "Bakery", quantity: "1 pack", estimatedCost: 2.50 },
          { name: "Fresh spinach", category: "Produce", quantity: "1 bag", estimatedCost: 1.90 },
          { name: "Pasta", category: "Pantry", quantity: "500g", estimatedCost: 1.30 },
          { name: "Cherry tomatoes", category: "Produce", quantity: "250g", estimatedCost: 2.00 },
          { name: "Fresh basil", category: "Produce", quantity: "1 bunch", estimatedCost: 1.50 }
        ],
        subs: [
          { original: "Fresh berries", substitute: "Frozen berries or chopped banana", reason: "More budget-friendly and longer shelf life." },
          { original: "Almond milk", substitute: "Oat milk or soy milk", reason: "Equally dairy-free and creamy." }
        ]
      },
      standard: {
        breakfast: {
          name: "Avocado & Tomato Toast",
          description: "Crispy sourdough toast topped with seasoned avocado mash.",
          prepTime: 10,
          cookTime: 3,
          steps: [
            "Toast two slices of sourdough bread.",
            "Mash avocado with lime juice, chili flakes, salt, and pepper.",
            "Spread on toast and top with sliced cherry tomatoes."
          ]
        },
        lunch: {
          name: "Quinoa Harvest Salad",
          description: "Nutritious grain bowl loaded with roasted sweet potatoes and kale.",
          prepTime: 15,
          cookTime: 20,
          steps: [
            "Boil quinoa according to package directions.",
            "Toss sweet potato cubes in olive oil and roast at 400°F for 20 mins.",
            "Combine quinoa, roasted sweet potatoes, chopped kale, and pumpkin seeds.",
            "Drizzle with lemon vinaigrette."
          ]
        },
        dinner: {
          name: "Coconut Lentil Dahl",
          description: "Creamy, aromatic red lentil stew served over jasmine rice.",
          prepTime: 10,
          cookTime: 25,
          steps: [
            "Sauté onion, garlic, and ginger in a pot with curry powder.",
            "Add red lentils, canned coconut milk, and vegetable broth.",
            "Simmer for 20 minutes until lentils are soft.",
            "Serve warm over steamed rice with a squeeze of lime."
          ]
        },
        groceries: [
          { name: "Sourdough bread", category: "Bakery", quantity: "1 loaf", estimatedCost: 3.50 },
          { name: "Avocados", category: "Produce", quantity: "2 units", estimatedCost: 2.50 },
          { name: "Quinoa", category: "Pantry", quantity: "250g", estimatedCost: 2.20 },
          { name: "Sweet potato", category: "Produce", quantity: "1 large", estimatedCost: 1.00 },
          { name: "Kale", category: "Produce", quantity: "1 bunch", estimatedCost: 2.00 },
          { name: "Red lentils", category: "Pantry", quantity: "500g", estimatedCost: 1.80 },
          { name: "Coconut milk", category: "Pantry", quantity: "1 can", estimatedCost: 1.60 },
          { name: "Jasmine rice", category: "Pantry", quantity: "1kg", estimatedCost: 2.50 },
          { name: "Lime & Ginger", category: "Produce", quantity: "1 set", estimatedCost: 1.20 }
        ],
        subs: [
          { original: "Quinoa", substitute: "Brown rice", reason: "Lowers grocery costs by roughly $1.50." },
          { original: "Sourdough", substitute: "Whole wheat bread", reason: "Standard bread is generally cheaper." }
        ]
      }
    },
    keto: {
      busy: {
        breakfast: {
          name: "Keto Scrambled Butter Eggs",
          description: "Rich and filling eggs cooked in golden grass-fed butter.",
          prepTime: 3,
          cookTime: 5,
          steps: [
            "Whisk 3 eggs with a splash of heavy cream, salt, and pepper.",
            "Melt 1 tbsp butter in a non-stick pan over medium-low heat.",
            "Pour in eggs, stir slowly to create soft curds.",
            "Top with shredded cheddar cheese."
          ]
        },
        lunch: {
          name: "Smoked Turkey & Avocado Lettuce Wraps",
          description: "Zero-carb, crisp wraps with fresh deli meat and avocado.",
          prepTime: 8,
          cookTime: 0,
          steps: [
            "Wash and separate large Romaine lettuce leaves.",
            "Layer turkey slices, Swiss cheese, and sliced avocado inside.",
            "Roll up and enjoy with keto-friendly mayo."
          ]
        },
        dinner: {
          name: "Cheesy Bacon Broccoli Skillet",
          description: "A fast, savory keto dinner skillet packed with protein and good fats.",
          prepTime: 5,
          cookTime: 10,
          steps: [
            "Chop bacon slices and fry in a hot skillet until crispy.",
            "Add broccoli florets directly into the bacon grease; sauté until tender.",
            "Stir in heavy cream and sour cream, then simmer for 2 minutes.",
            "Smother with mozzarella and cover until melted."
          ]
        },
        groceries: [
          { name: "Fresh eggs", category: "Dairy", quantity: "1 dozen", estimatedCost: 3.20 },
          { name: "Butter", category: "Dairy", quantity: "1 pack", estimatedCost: 2.80 },
          { name: "Shredded cheddar", category: "Dairy", quantity: "200g", estimatedCost: 3.00 },
          { name: "Romaine lettuce", category: "Produce", quantity: "1 head", estimatedCost: 1.80 },
          { name: "Sliced turkey", category: "Meat/Protein", quantity: "250g", estimatedCost: 4.50 },
          { name: "Swiss cheese", category: "Dairy", quantity: "150g", estimatedCost: 2.90 },
          { name: "Bacon", category: "Meat/Protein", quantity: "1 pack", estimatedCost: 5.50 },
          { name: "Broccoli", category: "Produce", quantity: "1 head", estimatedCost: 1.70 },
          { name: "Heavy cream", category: "Dairy", quantity: "250ml", estimatedCost: 1.80 }
        ],
        subs: [
          { original: "Sliced turkey", substitute: "Canned tuna", reason: "Significant cost saving, excellent source of lean protein." },
          { original: "Swiss cheese", substitute: "Cheddar cheese", reason: "If you already have cheddar, no need to buy a second cheese variety." }
        ]
      },
      standard: {
        breakfast: {
          name: "Bacon, Egg & Spinach Scramble",
          description: "Classic low-carb high fat breakfast scramble.",
          prepTime: 5,
          cookTime: 10,
          steps: [
            "Cook bacon in skillet until crisp, remove and crumble.",
            "Sauté fresh spinach in the remaining bacon fat.",
            "Add whisked eggs, scramble until cooked.",
            "Stir bacon back in and serve with half an avocado."
          ]
        },
        lunch: {
          name: "Keto Cobb Salad Bowl",
          description: "Satisfying salad with loaded fats: avocado, egg, blue cheese, and chicken.",
          prepTime: 10,
          cookTime: 12,
          steps: [
            "Boil eggs (if not pre-boiled). Pan sear chicken breast cublets.",
            "Chop romaine lettuce and place in a bowl.",
            "Arrange bacon bits, sliced chicken, boiled egg halves, and blue cheese on top.",
            "Drizzle with high-fat ranch dressing."
          ]
        },
        dinner: {
          name: "Pan-Seared Salmon with Asparagus",
          description: "Crispy-skinned salmon fillet served with lemon-garlic butter asparagus.",
          prepTime: 10,
          cookTime: 15,
          steps: [
            "Season salmon skin-side down with salt and pepper.",
            "Sear salmon in a hot skillet with olive oil (skin side first) for 4-5 mins per side.",
            "Remove salmon; add butter, minced garlic, and asparagus to the same pan.",
            "Sauté asparagus for 5 minutes, squeeze fresh lemon over it, and serve next to salmon."
          ]
        },
        groceries: [
          { name: "Bacon", category: "Meat/Protein", quantity: "1 pack", estimatedCost: 5.50 },
          { name: "Eggs", category: "Dairy", quantity: "1 dozen", estimatedCost: 3.20 },
          { name: "Spinach", category: "Produce", quantity: "1 bag", estimatedCost: 1.90 },
          { name: "Avocado", category: "Produce", quantity: "2 units", estimatedCost: 2.50 },
          { name: "Chicken breast", category: "Meat/Protein", quantity: "500g", estimatedCost: 5.80 },
          { name: "Blue cheese", category: "Dairy", quantity: "100g", estimatedCost: 3.20 },
          { name: "Salmon fillets", category: "Meat/Protein", quantity: "2 pieces", estimatedCost: 11.50 },
          { name: "Asparagus", category: "Produce", quantity: "1 bunch", estimatedCost: 3.20 },
          { name: "Lemon & Garlic", category: "Produce", quantity: "1 set", estimatedCost: 1.00 }
        ],
        subs: [
          { original: "Salmon fillets", substitute: "Chicken thighs or pork chops", reason: "Cuts meal cost dramatically (saves around $7.00)." },
          { original: "Asparagus", substitute: "Green beans or broccoli", reason: "More budget-friendly and green-diet compliant." }
        ]
      }
    },
    standard: {
      busy: {
        breakfast: {
          name: "Banana Honey Oatmeal",
          description: "Warm, hearty oats sweet rolled in honey and banana.",
          prepTime: 3,
          cookTime: 5,
          steps: [
            "Boil rolled oats in milk/water ratio of choice.",
            "Stir in honey and a pinch of cinnamon.",
            "Top with sliced banana and a spoonful of peanut butter."
          ]
        },
        lunch: {
          name: "Classic Ham & Cheese Toastie",
          description: "Golden brown sandwich loaded with melted cheddar and ham.",
          prepTime: 5,
          cookTime: 5,
          steps: [
            "Butter two slices of bread on the outer sides.",
            "Layer deli ham and sliced cheddar between the bread.",
            "Toast in a hot pan for 2-3 minutes per side until crispy."
          ]
        },
        dinner: {
          name: "Garlic Butter Beef Rice Bowl",
          description: "Juicy, quick skillet minced beef over steaming hot rice.",
          prepTime: 5,
          cookTime: 12,
          steps: [
            "Brown ground beef in a skillet with garlic and onion powder.",
            "Drain excess fat; add butter and soy sauce, cook for 2 more minutes.",
            "Serve hot beef over cooked rice and top with sliced green onions."
          ]
        },
        groceries: [
          { name: "Rolled oats", category: "Pantry", quantity: "500g", estimatedCost: 1.50 },
          { name: "Bananas", category: "Produce", quantity: "1 bunch", estimatedCost: 1.20 },
          { name: "Honey", category: "Pantry", quantity: "1 jar", estimatedCost: 2.80 },
          { name: "Sliced bread", category: "Bakery", quantity: "1 loaf", estimatedCost: 2.00 },
          { name: "Deli ham", category: "Meat/Protein", quantity: "200g", estimatedCost: 3.50 },
          { name: "Cheddar cheese", category: "Dairy", quantity: "200g", estimatedCost: 3.00 },
          { name: "Ground beef", category: "Meat/Protein", quantity: "400g", estimatedCost: 5.20 },
          { name: "White rice", category: "Pantry", quantity: "1kg", estimatedCost: 1.80 },
          { name: "Green onions", category: "Produce", quantity: "1 bunch", estimatedCost: 0.90 }
        ],
        subs: [
          { original: "Ground beef", substitute: "Ground turkey or lentils", reason: "Lighter protein option, saves about $1.50." },
          { original: "Deli ham", substitute: "Canned chicken breast", reason: "Longer shelf life and cheaper by weight." }
        ]
      },
      standard: {
        breakfast: {
          name: "Fluffy Buttermilk Pancakes",
          description: "Tall stacks of pancakes served with maple syrup.",
          prepTime: 10,
          cookTime: 10,
          steps: [
            "Whisk flour, sugar, baking powder, and a pinch of salt.",
            "Add milk, egg, and melted butter; mix until mostly smooth.",
            "Pour ladlefuls onto hot greased skillet; cook until bubbles pop, flip and brown.",
            "Serve with maple syrup and fresh fruit."
          ]
        },
        lunch: {
          name: "Lemon Herb Grilled Chicken Salad",
          description: "Fresh greens and tender chicken breasts with lemon dressing.",
          prepTime: 15,
          cookTime: 15,
          steps: [
            "Season chicken breasts with oregano, salt, pepper, and garlic powder.",
            "Grill chicken in pan until cooked through (6-7 mins per side). Slice.",
            "Toss mixed greens, cucumbers, and tomatoes in a bowl.",
            "Top with chicken slices and olive oil + lemon dressing."
          ]
        },
        dinner: {
          name: "Sheet Pan Honey Mustard Salmon & Veggies",
          description: "One-pan salmon dinner baked with sweet honey mustard glaze.",
          prepTime: 10,
          cookTime: 20,
          steps: [
            "Cut broccoli and baby potatoes into small bite pieces.",
            "Toss vegetables in oil, salt, and pepper; place on baking tray and bake for 10 minutes at 400°F.",
            "Add salmon fillets to sheet pan, glaze them with honey mustard sauce.",
            "Bake salmon and vegetables together for an additional 10-12 minutes."
          ]
        },
        groceries: [
          { name: "Flour & Sugar", category: "Pantry", quantity: "1 set", estimatedCost: 1.50 },
          { name: "Milk & Eggs", category: "Dairy", quantity: "1 set", estimatedCost: 3.50 },
          { name: "Maple syrup", category: "Pantry", quantity: "1 bottle", estimatedCost: 4.20 },
          { name: "Chicken breast", category: "Meat/Protein", quantity: "500g", estimatedCost: 5.80 },
          { name: "Mixed salad greens", category: "Produce", quantity: "1 box", estimatedCost: 2.90 },
          { name: "Cucumber & Tomatoes", category: "Produce", quantity: "1 set", estimatedCost: 2.20 },
          { name: "Salmon fillets", category: "Meat/Protein", quantity: "2 pieces", estimatedCost: 11.50 },
          { name: "Broccoli florets", category: "Produce", quantity: "300g", estimatedCost: 1.80 },
          { name: "Baby potatoes", category: "Produce", quantity: "500g", estimatedCost: 1.60 }
        ],
        subs: [
          { original: "Salmon fillets", substitute: "Pork chops or chicken breasts", reason: "Reduces cost by up to $8.00." },
          { original: "Maple syrup", substitute: "Honey or agave", reason: "Easily interchangeable sweet toppings." }
        ]
      }
    }
  };

  // Resolve diet category
  let dietKey = "standard";
  if (params.diet === "vegan" || params.diet === "vegetarian") {
    dietKey = "vegan";
  } else if (params.diet === "keto" || params.diet === "low-carb") {
    dietKey = "keto";
  }

  // Resolve schedule category
  let schedKey = "standard";
  if (isBusy) {
    schedKey = "busy";
  }

  const selectedTemplate = meals[dietKey][schedKey];

  // Deep clone template
  const plan = JSON.parse(JSON.stringify(selectedTemplate));

  // Scale prices to Rupees (INR) programmatically: scale by 80x for realistic INR prices
  plan.groceries.forEach(item => {
    item.estimatedCost = Number((item.estimatedCost * 80).toFixed(0)); // Round to nearest Rupee
  });

  // Scale dollar savings in substitution reasons
  plan.subs.forEach(sub => {
    sub.reason = sub.reason.replace(/\$(\d+(\.\d+)?)/g, (match, p1) => {
      const usd = parseFloat(p1);
      return `₹${Math.round(usd * 80)}`;
    });
  });

  // Dynamic cost adjuster based on user budget
  let totalCost = plan.groceries.reduce((sum, item) => sum + item.estimatedCost, 0);

  // If user budget is extremely low, prune some items or adjust costs downwards (simulating budget optimization)
  if (totalCost > params.budget) {
    plan.groceries.forEach(item => {
      // simulate buying smaller quantities or cheaper variants
      if (item.estimatedCost > 240) { // e.g. > ₹240
        item.estimatedCost = Number((item.estimatedCost * 0.75).toFixed(0));
        item.quantity = "Budget/Store-brand pack";
      }
    });
    totalCost = plan.groceries.reduce((sum, item) => sum + item.estimatedCost, 0);
  }

  const isFeasible = totalCost <= params.budget;

  let statusMessage = "";
  let savingTips = [];

  if (isFeasible) {
    statusMessage = `Your meal plan is fully FEASIBLE! The estimated cost is ₹${totalCost.toFixed(2)}, which fits under your ₹${params.budget.toFixed(2)} budget.`;
    savingTips = [
      "Check your pantry for staple items (spices, cooking oils, rice) before buying new ones.",
      "Consider buying items in store-brand packaging to reduce the cost further.",
      "Meal prep any leftovers for snack items later in the week."
    ];
  } else {
    statusMessage = `OVER BUDGET: The estimated cost of ₹${totalCost.toFixed(2)} exceeds your target budget of ₹${params.budget.toFixed(2)}. Review the substitutions list below to bring down costs.`;
    savingTips = [
      "CRITICAL: Swap Salmon or chicken breast with cheaper protein sources (like eggs, lentils, or canned beans).",
      "Buy loose vegetables instead of pre-packaged bags to control weight and cost.",
      "Purchase grains (quinoa, rice, oats) from bulk bins rather than packaged boxes."
    ];
  }

  return {
    breakfast: plan.breakfast,
    lunch: plan.lunch,
    dinner: plan.dinner,
    groceryList: plan.groceries,
    substitutions: plan.subs,
    budgetAnalysis: {
      totalCost: Number(totalCost.toFixed(2)),
      isFeasible,
      statusMessage,
      savingTips
    }
  };
}
