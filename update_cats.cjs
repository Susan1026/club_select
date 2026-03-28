const fs = require('fs');

let typesContent = fs.readFileSync('D:/project_web/club/src/types.ts', 'utf-8');

const newCategoriesStr = `export const CATEGORIES: Category[] = [
  {
    id: "academic",
    name: "学术",
    subCategories: [
      { id: "science", name: "自然科学类" },
      { id: "humanities", name: "人文社科类" },
      { id: "lang_debate", name: "语言思辨类" },
    ],
  },
  {
    id: "sports",
    name: "体育",
    subCategories: [
      { id: "ball_sports", name: "球类运动" },
      { id: "martial_arts", name: "武术搏击" },
      { id: "water_sports", name: "水上运动" },
      { id: "fitness", name: "综合体能" },
    ],
  },
  {
    id: "charity",
    name: "公益",
    subCategories: [
      { id: "education", name: "支教助学" },
      { id: "eco_animal", name: "环保与动保" },
      { id: "healthcare", name: "助老与医疗" },
      { id: "mental", name: "心理关怀" },
    ],
  },
  {
    id: "arts",
    name: "艺术",
    subCategories: [
      { id: "music", name: "音乐乐器" },
      { id: "dance_drama", name: "舞蹈表演" },
      { id: "visual_arts", name: "视觉影像" },
      { id: "literature", name: "文学与书画" },
    ],
  },
  {
    id: "practice",
    name: "实践",
    subCategories: [
      { id: "startup_career", name: "创新创业" },
      { id: "media_photo", name: "传媒宣发" },
      { id: "esports", name: "电子竞技" },
      { id: "tech_practice", name: "科技实践" },
    ],
  },
];`;

const subCatMap = {
  // academic
  "cs": "science", "math": "science", "phys": "science",
  "hist": "humanities", "phil": "humanities", "econ": "humanities",
  "lang": "lang_debate", "debate": "lang_debate",
  // sports
  "basketball": "ball_sports", "football": "ball_sports", "badminton": "ball_sports", "tennis": "ball_sports", "pingpong": "ball_sports", "volleyball": "ball_sports",
  "swimming": "water_sports",
  "yoga": "fitness",
  // charity
  "teaching": "education",
  "eco": "eco_animal", "animal": "eco_animal",
  "redcross": "healthcare", "elderly": "healthcare",
  "mental": "mental",
  // arts
  "instrument": "music",
  "dance": "dance_drama", "drama": "dance_drama", "magic": "dance_drama",
  "painting": "literature", "film": "visual_arts", "calligraphy": "literature", "literature": "literature",
  // practice
  "startup": "startup_career", "finance": "startup_career", "law": "startup_career", "marketing": "startup_career",
  "media": "media_photo", "photo": "media_photo",
  "esports": "esports",
  "robot": "tech_practice"
};

// Replace categories definition
const catRegex = /export const CATEGORIES: Category\[\] = \[[\s\S]*?\];/;
typesContent = typesContent.replace(catRegex, newCategoriesStr);

// Also need to get all subCategory values in clubs and update them.
// We'll replace all matches of subCategory: "xxx" with subCategory: "yyy"
typesContent = typesContent.replace(/subCategory:\s*"([a-z_]+)"/g, (match, p1) => {
  return 'subCategory: "' + (subCatMap[p1] || p1) + '"';
});

fs.writeFileSync('D:/project_web/club/src/types.ts', typesContent);
console.log("types.ts updated successfully");
