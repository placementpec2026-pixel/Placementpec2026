export interface CodingTestCase {
  input: string;
  expectedOutput: string;
  explanation?: string;
}

export interface Problem {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  category: string;
  description: string;
  testCases: CodingTestCase[];
  baseCode: {
    python: string;
    java: string;
    cpp: string;
    javascript: string;
  };
  solutionKeywords?: string[];
}

export const PROBLEMS_DATA: Problem[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    category: "Arrays & Hashing",
    description: `### Two Sum

Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.

You can return the answer in any order.

---

### Examples

**Example 1:**
- **Input:** \`nums = [2,7,11,15]\`, \`target = 9\`
- **Output:** \`[0,1]\`
- **Explanation:** Because \`nums[0] + nums[1] == 9\`, we return \`[0, 1]\`.

**Example 2:**
- **Input:** \`nums = [3,2,4]\`, \`target = 6\`
- **Output:** \`[1,2]\`

**Example 3:**
- **Input:** \`nums = [3,3]\`, \`target = 6\`
- **Output:** \`[0,1]\`

---

### Constraints
- $2 \leq \text{nums.length} \leq 10^4$
- $-10^9 \leq \text{nums}[i] \leq 10^9$
- $-10^9 \leq \text{target} \leq 10^9$
`,
    testCases: [
      { input: "[2,7,11,15], 9", expectedOutput: "[0,1]", explanation: "nums[0] + nums[1] = 2 + 7 = 9" },
      { input: "[3,2,4], 6", expectedOutput: "[1,2]", explanation: "nums[1] + nums[2] = 2 + 4 = 6" },
      { input: "[3,3], 6", expectedOutput: "[0,1]", explanation: "nums[0] + nums[1] = 3 + 3 = 6" }
    ],
    baseCode: {
      python: "def solve(nums, target):\n    # Write your python code here\n    # Should return a list of two indices\n    pass\n",
      java: "import java.util.*;\n\npublic class Solution {\n    public int[] solve(int[] nums, int target) {\n        // Write your java code here\n        return new int[]{0, 0};\n    }\n}\n",
      cpp: "#include <vector>\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> solve(vector<int>& nums, int target) {\n        // Write your C++ code here\n        return {0, 0};\n    }\n};\n",
      javascript: "function solve(nums, target) {\n    // Write your javascript code here\n    const map = new Map();\n    for (let i = 0; i < nums.length; i++) {\n        const diff = target - nums[i];\n        if (map.has(diff)) {\n            return [map.get(diff), i];\n        }\n        map.set(nums[i], i);\n    }\n    return [];\n}\n"
    },
    solutionKeywords: ["map", "dict", "hash", "for", "while"]
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    category: "Stack",
    description: `### Valid Parentheses

Given a string \`s\` containing just the characters \`'\('\`, \`'\)'\`, \`'\{'\`, \`'\}'\`, \`'\['\` and \`'\]'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

---

### Examples

**Example 1:**
- **Input:** \`s = "()"\`
- **Output:** \`true\`

**Example 2:**
- **Input:** \`s = "()[]{}"\`
- **Output:** \`true\`

**Example 3:**
- **Input:** \`s = "(]"\`
- **Output:** \`false\`

---

### Constraints
- $1 \leq \text{s.length} \leq 10^4$
- \`s\` consists of parentheses only.
`,
    testCases: [
      { input: '\"()\"', expectedOutput: "true" },
      { input: '\"()[]{}\"', expectedOutput: "true" },
      { input: '\"(]\"', expectedOutput: "false" }
    ],
    baseCode: {
      python: "def solve(s):\n    # Write your python code here\n    # Should return a boolean\n    pass\n",
      java: "import java.util.*;\n\npublic class Solution {\n    public boolean solve(String s) {\n        // Write your java code here\n        return false;\n    }\n}\n",
      cpp: "#include <string>\n#include <stack>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool solve(string s) {\n        // Write your C++ code here\n        return false;\n    }\n};\n",
      javascript: "function solve(s) {\n    // Write your javascript code here\n    const stack = [];\n    const pairs = { ')': '(', '}': '{', ']': '[' };\n    for (let char of s) {\n        if (['(', '{', '['].includes(char)) {\n            stack.push(char);\n        } else {\n            if (stack.pop() !== pairs[char]) return false;\n        }\n    }\n    return stack.length === 0;\n}\n"
    },
    solutionKeywords: ["stack", "pop", "push", "array", "map", "pairs"]
  },
  {
    id: "panimalar-roll-validator",
    title: "Panimalar Roll Number Validator",
    difficulty: "Medium",
    category: "Strings & Regex",
    description: `### Panimalar Roll Number Validator

The Panimalar Campus Roll Number follows a strict regulatory format:
- It starts with a 2-digit batch year (e.g., \`21\` for 2021).
- Followed by a 3-character department code from: \`["CSE", "ECE", "EEE", "IT", "MECH", "AIDS"]\`.
- Ends with a 3-digit serial number starting from \`001\` to \`240\` (e.g., \`045\`).

Given a roll number string, return \`true\` if it is a valid Panimalar Roll Number, and \`false\` otherwise.

---

### Examples

**Example 1:**
- **Input:** \`s = "21CSE102"\`
- **Output:** \`true\`
- **Explanation:** 21 (year), CSE (department), 102 (valid serial between 001 and 240).

**Example 2:**
- **Input:** \`s = "19IT241"\`
- **Output:** \`false\`
- **Explanation:** Serial 241 is out of the allowed range of 240.

**Example 3:**
- **Input:** \`s = "22CIV005"\`
- **Output:** \`false\`
- **Explanation:** CIV is not an allowed department code.

---

### Constraints
- String length is always 8 characters.
`,
    testCases: [
      { input: '\"21CSE102\"', expectedOutput: "true" },
      { input: '\"19IT241\"', expectedOutput: "false" },
      { input: '\"22CIV005\"', expectedOutput: "false" }
    ],
    baseCode: {
      python: "def solve(s):\n    # Write your python code here\n    # Returns boolean\n    pass\n",
      java: "public class Solution {\n    public boolean solve(String s) {\n        // Write your java code here\n        return false;\n    }\n}\n",
      cpp: "#include <string>\nusing namespace std;\n\nclass Solution {\npublic:\n    bool solve(string s) {\n        // Write your C++ code here\n        return false;\n    }\n};\n",
      javascript: "function solve(s) {\n    if (s.length !== 8) return false;\n    const year = s.substring(0, 2);\n    const dept = s.substring(2, 5);\n    const serialStr = s.substring(5, 8);\n    \n    if (isNaN(year) || isNaN(serialStr)) return false;\n    const serial = parseInt(serialStr, 10);\n    if (serial < 1 || serial > 240) return false;\n    \n    const depts = [\"CSE\", \"ECE\", \"EEE\", \"IT\", \"MECH\", \"AIDS\"];\n    return depts.includes(dept);\n}\n"
    },
    solutionKeywords: ["substring", "slice", "regex", "match", "parseInt", "depts"]
  },
  {
    id: "panimalar-merit-list",
    title: "Panimalar Gold Medal Merit List Sorter",
    difficulty: "Medium",
    category: "Sorting",
    description: `### Panimalar Gold Medal Merit List Sorter

The Panimalar administration wants to shortlist students for the prestigious **Jubilee Gold Medal**.
Shortlisting requires sorting candidates using a strict compound priority order:
1. **Primary Sort Key:** Higher CGPA (descending order).
2. **Secondary Sort Key:** Lower active arrear count (ascending order).
3. **Tertiary Sort Key:** Higher attendance percentage (descending order).

You are given an array of student objects. Each object contains \`name\` (string), \`cgpa\` (float), \`arrears\` (int), and \`attendance\` (float).
Sort and return the sorted student names in order of their merit rank.

---

### Examples

**Example 1:**
- **Input:**
  \`\`\`json
  [
    {"name": "Anitha", "cgpa": 8.9, "arrears": 0, "attendance": 98.0},
    {"name": "Bala", "cgpa": 9.2, "arrears": 1, "attendance": 95.0},
    {"name": "Chandru", "cgpa": 9.2, "arrears": 0, "attendance": 94.0}
  ]
  \`\`\`
- **Output:** \`["Chandru", "Bala", "Anitha"]\`
- **Explanation:** 
  Chandru and Bala have the highest CGPA (9.2). Chandru wins because he has 0 arrears compared to Bala's 1. 
  Anitha has 8.9 CGPA, so she comes last.

---

### Constraints
- $1 \leq \text{students.length} \leq 100$
`,
    testCases: [
      { 
        input: '[{"name": "Anitha", "cgpa": 8.9, "arrears": 0, "attendance": 98}, {"name": "Bala", "cgpa": 9.2, "arrears": 1, "attendance": 95}, {"name": "Chandru", "cgpa": 9.2, "arrears": 0, "attendance": 94}]', 
        expectedOutput: '["Chandru", "Bala", "Anitha"]' 
      }
    ],
    baseCode: {
      python: "def solve(students):\n    # Write your python code here\n    # Students is a list of dicts. Return list of sorted names.\n    pass\n",
      java: "import java.util.*;\n\npublic class Solution {\n    public List<String> solve(List<Map<String, Object>> students) {\n        // Write your java code here\n        return new ArrayList<>();\n    }\n}\n",
      cpp: "#include <vector>\n#include <string>\nusing namespace std;\n\nstruct Student {\n    string name;\n    double cgpa;\n    int arrears;\n    double attendance;\n};\n\nclass Solution {\npublic:\n    vector<string> solve(vector<Student>& students) {\n        // Write C++ code here\n        return {};\n    }\n};\n",
      javascript: "function solve(students) {\n    // Write your javascript code here\n    const sorted = [...students].sort((a, b) => {\n        if (b.cgpa !== a.cgpa) return b.cgpa - a.cgpa;\n        if (a.arrears !== b.arrears) return a.arrears - b.arrears;\n        return b.attendance - a.attendance;\n    });\n    return sorted.map(s => s.name);\n}\n"
    },
    solutionKeywords: ["sort", "lambda", "comparator", "compare", "map"]
  },
  {
    id: "merge-sorted-lists",
    title: "Merge Two Sorted Lists",
    difficulty: "Easy",
    category: "Linked List",
    description: `### Merge Two Sorted Lists

You are given the heads of two sorted linked lists \`list1\` and \`list2\`.

Merge the two lists into one **sorted** linked list. The list should be made by splicing together the nodes of the first two lists.

Return *the head of the merged linked list*.

---

### Examples

**Example 1:**
- **Input:** \`list1 = [1,2,4]\`, \`list2 = [1,3,4]\`
- **Output:** \`[1,1,2,3,4,4]\`

**Example 2:**
- **Input:** \`list1 = []\`, \`list2 = []\`
- **Output:** \`[]\`

**Example 3:**
- **Input:** \`list1 = []\`, \`list2 = [0]\`
- **Output:** \`[0]\`

---

### Constraints
- The number of nodes in both lists is in the range \`[0, 50]\`.
- \`-100 <= Node.val <= 100\`
- Both \`list1\` and \`list2\` are sorted in non-decreasing order.
`,
    testCases: [
      { input: "[1,2,4], [1,3,4]", expectedOutput: "[1,1,2,3,4,4]" },
      { input: "[], []", expectedOutput: "[]" }
    ],
    baseCode: {
      python: "def solve(l1, l2):\n    # Write python code here\n    # For this challenge, represent linked lists as arrays for simplicity\n    pass\n",
      java: "public class Solution {\n    public int[] solve(int[] l1, int[] l2) {\n        // Represented as arrays for simplicity\n        return new int[0];\n    }\n}\n",
      cpp: "class Solution {\npublic:\n    vector<int> solve(vector<int>& l1, vector<int>& l2) {\n        // Represented as arrays for simplicity\n        return {};\n    }\n};\n",
      javascript: "function solve(l1, l2) {\n    // Represented as arrays for simplicity\n    const result = [];\n    let i = 0, j = 0;\n    while (i < l1.length && j < l2.length) {\n        if (l1[i] < l2[j]) {\n            result.push(l1[i++]);\n        } else {\n            result.push(l2[j++]);\n        }\n    }\n    while (i < l1.length) result.push(l1[i++]);\n    while (j < l2.length) result.push(l2[j++]);\n    return result;\n}\n"
    },
    solutionKeywords: ["while", "push", "append", "pointer", "index"]
  },
  {
    id: "max-water-container",
    title: "Container With Most Water",
    difficulty: "Medium",
    category: "Two Pointers",
    description: `### Container With Most Water

You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines drawn such that the two endpoints of the \`i\`-th line are \`(i, 0)\` and \`(i, height[i])\`.

Find two lines that together with the x-axis form a container, such that the container contains the most water.

Return *the maximum amount of water a container can store*.

**Notice** that you may not slant the container.

---

### Examples

**Example 1:**
- **Input:** \`height = [1,8,6,2,5,4,8,3,7]\`
- **Output:** \`49\`
- **Explanation:** The above vertical lines are represented by array \`[1,8,6,2,5,4,8,3,7]\`. In this case, the max area of water (blue section) the container can contain is 49.

**Example 2:**
- **Input:** \`height = [1,1]\`
- **Output:** \`1\`

---

### Constraints
- $n = \text{height.length}$
- $2 \leq n \leq 10^5$
- $0 \leq \text{height}[i] \leq 10^4$
`,
    testCases: [
      { input: "[1,8,6,2,5,4,8,3,7]", expectedOutput: "49" },
      { input: "[1,1]", expectedOutput: "1" }
    ],
    baseCode: {
      python: "def solve(height):\n    # Write python code here\n    pass\n",
      java: "public class Solution {\n    public int solve(int[] height) {\n        // Write java code here\n        return 0;\n    }\n}\n",
      cpp: "class Solution {\npublic:\n    int solve(vector<int>& height) {\n        // Write C++ code here\n        return 0;\n    }\n};\n",
      javascript: "function solve(height) {\n    // Write javascript code here\n    let left = 0;\n    let right = height.length - 1;\n    let maxArea = 0;\n    while (left < right) {\n        const width = right - left;\n        const currentHeight = Math.min(height[left], height[right]);\n        maxArea = Math.max(maxArea, width * currentHeight);\n        if (height[left] < height[right]) {\n            left++;\n        } else {\n            right--;\n        }\n    }\n    return maxArea;\n}\n"
    },
    solutionKeywords: ["while", "left", "right", "Math.min", "Math.max", "min", "max"]
  },
  {
    id: "fizz-buzz-attendance",
    title: "Panimalar FizzBuzz Attendance",
    difficulty: "Easy",
    category: "Arrays",
    description: `### Panimalar FizzBuzz Attendance

Panimalar's automated roll-call system uses a special logging protocol to verify active attention spans:
Given an integer \`n\`, return a string array \`answer\` (1-indexed) where:
- \`answer[i] == "Panimalar"\` if \`i\` is divisible by 3 and 5.
- \`answer[i] == "Pani"\` if \`i\` is divisible by 3.
- \`answer[i] == "Malar"\` if \`i\` is divisible by 5.
- \`answer[i] == str(i)\` if none of the above conditions are true.

---

### Examples

**Example 1:**
- **Input:** \`n = 3\`
- **Output:** \`["1","2","Pani"]\`

**Example 2:**
- **Input:** \`n = 5\`
- **Output:** \`["1","2","Pani","4","Malar"]\`

**Example 3:**
- **Input:** \`n = 15\`
- **Output:** \`["1","2","Pani","4","Malar","Pani","7","8","Pani","Malar","11","Pani","13","14","Panimalar"]\`

---

### Constraints
- $1 \leq n \leq 10^4$
`,
    testCases: [
      { input: "3", expectedOutput: '["1","2","Pani"]' },
      { input: "5", expectedOutput: '["1","2","Pani","4","Malar"]' },
      { input: "15", expectedOutput: '["1","2","Pani","4","Malar","Pani","7","8","Pani","Malar","11","Pani","13","14","Panimalar"]' }
    ],
    baseCode: {
      python: "def solve(n):\n    # Write python code here\n    pass\n",
      java: "import java.util.*;\npublic class Solution {\n    public List<String> solve(int n) {\n        // Write java code here\n        return new ArrayList<>();\n    }\n}\n",
      cpp: "#include <vector>\n#include <string>\nusing namespace std;\nclass Solution {\npublic:\n    vector<string> solve(int n) {\n        // Write C++ code here\n        return {};\n    }\n};\n",
      javascript: "function solve(n) {\n    const ans = [];\n    for (let i = 1; i <= n; i++) {\n        if (i % 3 === 0 && i % 5 === 0) {\n            ans.push(\"Panimalar\");\n        } else if (i % 3 === 0) {\n            ans.push(\"Pani\");\n        } else if (i % 5 === 0) {\n            ans.push(\"Malar\");\n        } else {\n            ans.push(String(i));\n        }\n    }\n    return ans;\n}\n"
    },
    solutionKeywords: ["%", "mod", "divisible", "push", "append", "Panimalar", "Pani", "Malar"]
  },
  {
    id: "valid-anagram",
    title: "Valid Anagram",
    difficulty: "Easy",
    category: "Arrays & Hashing",
    description: `### Valid Anagram

Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.

An **Anagram** is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.

---

### Examples

**Example 1:**
- **Input:** \`s = "anagram"\`, \`t = "nagaram"\`
- **Output:** \`true\`

**Example 2:**
- **Input:** \`s = "rat"\`, \`t = "car"\`
- **Output:** \`false\`

---

### Constraints
- $1 \leq \text{s.length}, \text{t.length} \leq 5 \cdot 10^4$
- \`s\` and \`t\` consist of lowercase English letters.
`,
    testCases: [
      { input: '\"anagram\", \"nagaram\"', expectedOutput: "true" },
      { input: '\"rat\", \"car\"', expectedOutput: "false" }
    ],
    baseCode: {
      python: "def solve(s, t):\n    # Write python code here\n    pass\n",
      java: "public class Solution {\n    public boolean solve(String s, String t) {\n        // Write java code here\n        return false;\n    }\n}\n",
      cpp: "class Solution {\npublic:\n    bool solve(string s, string t) {\n        // Write C++ code here\n        return false;\n    }\n};\n",
      javascript: "function solve(s, t) {\n    if (s.length !== t.length) return false;\n    const charCount = {};\n    for (let char of s) {\n        charCount[char] = (charCount[char] || 0) + 1;\n    }\n    for (let char of t) {\n        if (!charCount[char]) return false;\n        charCount[char]--;\n    }\n    return true;\n}\n"
    },
    solutionKeywords: ["sort", "split", "join", "count", "dict", "map"]
  }
];
