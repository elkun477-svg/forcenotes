/* Exercises for the Apex practice page. Each one asks for a single static method. Tests run in the browser against the learner's code.
 * Solutions are checked in Node when the site is built (node tools/check-site.js), so they never drift from the engine. */
(function (root) {
  var list = [
    {
      id: 'a1', title: 'Add up a list', level: 'Beginner', fn: 'sumList',
      ask: 'Write sumList so it returns the total of all the Integers in the list. An empty list should return 0.',
      hint: 'Declare Integer total = 0, then loop with for (Integer n : numbers) and add each one.',
      starter: 'public static Integer sumList(List<Integer> numbers) {\n    // your code here\n    return 0;\n}',
      solution: 'public static Integer sumList(List<Integer> numbers) {\n    Integer total = 0;\n    for (Integer n : numbers) {\n        total += n;\n    }\n    return total;\n}',
      tests: [{ args: [[1, 2, 3]], expect: 6 }, { args: [[]], expect: 0 }, { args: [[-5, 5, 10]], expect: 10 }, { args: [[7]], expect: 7 }]
    },
    {
      id: 'a2', title: 'Even or odd', level: 'Beginner', fn: 'isEven',
      ask: 'Write isEven so it returns true when the number is even and false when it is odd.',
      hint: 'Math.mod(number, 2) gives the remainder after dividing by 2.',
      starter: 'public static Boolean isEven(Integer number) {\n    // your code here\n    return false;\n}',
      solution: 'public static Boolean isEven(Integer number) {\n    return Math.mod(number, 2) == 0;\n}',
      tests: [{ args: [4], expect: true }, { args: [7], expect: false }, { args: [0], expect: true }, { args: [-3], expect: false }]
    },
    {
      id: 'a3', title: 'Count the vowels', level: 'Beginner', fn: 'countVowels',
      ask: 'Write countVowels so it returns how many of the letters a, e, i, o, u appear in the text, ignoring upper and lower case.',
      hint: 'Lower-case the text, then check each one-letter substring against a string of vowels with contains().',
      starter: 'public static Integer countVowels(String text) {\n    // your code here\n    return 0;\n}',
      solution: "public static Integer countVowels(String text) {\n    String lower = text.toLowerCase();\n    String vowels = 'aeiou';\n    Integer count = 0;\n    for (Integer i = 0; i < lower.length(); i++) {\n        if (vowels.contains(lower.substring(i, i + 1))) {\n            count++;\n        }\n    }\n    return count;\n}",
      tests: [{ args: ['Salesforce'], expect: 4 }, { args: [''], expect: 0 }, { args: ['RHYTHM'], expect: 0 }, { args: ['Education'], expect: 5 }]
    },
    {
      id: 'a4', title: 'Biggest number', level: 'Beginner', fn: 'maxOf',
      ask: 'Write maxOf so it returns the largest Integer in the list, or null if the list is empty.',
      hint: 'Start with null, then replace it whenever you find a bigger value (or the first value).',
      starter: 'public static Integer maxOf(List<Integer> numbers) {\n    // your code here\n    return null;\n}',
      solution: 'public static Integer maxOf(List<Integer> numbers) {\n    Integer best = null;\n    for (Integer n : numbers) {\n        if (best == null || n > best) {\n            best = n;\n        }\n    }\n    return best;\n}',
      tests: [{ args: [[3, 9, 2]], expect: 9 }, { args: [[]], expect: null }, { args: [[-4, -1, -9]], expect: -1 }, { args: [[5]], expect: 5 }]
    },
    {
      id: 'a5', title: 'FizzBuzz', level: 'Intermediate', fn: 'fizzBuzz',
      ask: "Write fizzBuzz so it returns a List<String> for the numbers 1 to n: 'Fizz' for multiples of 3, 'Buzz' for multiples of 5, 'FizzBuzz' for both, otherwise the number as text.",
      hint: 'Check the multiple-of-both case first. String.valueOf(i) turns a number into text.',
      starter: 'public static List<String> fizzBuzz(Integer n) {\n    List<String> result = new List<String>();\n    // your code here\n    return result;\n}',
      solution: "public static List<String> fizzBuzz(Integer n) {\n    List<String> result = new List<String>();\n    for (Integer i = 1; i <= n; i++) {\n        if (Math.mod(i, 15) == 0) {\n            result.add('FizzBuzz');\n        } else if (Math.mod(i, 3) == 0) {\n            result.add('Fizz');\n        } else if (Math.mod(i, 5) == 0) {\n            result.add('Buzz');\n        } else {\n            result.add(String.valueOf(i));\n        }\n    }\n    return result;\n}",
      tests: [{ args: [5], expect: ['1', '2', 'Fizz', '4', 'Buzz'] }, { args: [15], expect: ['1', '2', 'Fizz', '4', 'Buzz', 'Fizz', '7', '8', 'Fizz', 'Buzz', '11', 'Fizz', '13', '14', 'FizzBuzz'] }, { args: [0], expect: [] }]
    },
    {
      id: 'a6', title: 'Remove duplicates', level: 'Intermediate', fn: 'uniqueNames',
      ask: 'Write uniqueNames so it returns a Set<String> containing each name from the list once.',
      hint: 'A Set ignores duplicates by itself. Add each name, or pass the list to the Set constructor.',
      starter: 'public static Set<String> uniqueNames(List<String> names) {\n    // your code here\n    return new Set<String>();\n}',
      solution: 'public static Set<String> uniqueNames(List<String> names) {\n    Set<String> result = new Set<String>();\n    for (String name : names) {\n        result.add(name);\n    }\n    return result;\n}',
      tests: [{ args: [['Ana', 'Ben', 'Ana']], expect: ['Ana', 'Ben'] }, { args: [[]], expect: [] }, { args: [['x', 'y', 'z']], expect: ['x', 'y', 'z'] }]
    },
    {
      id: 'a7', title: 'Count the words', level: 'Intermediate', fn: 'wordCount',
      ask: 'Write wordCount so it returns a Map<String, Integer> showing how many times each word appears in the text. Words are separated by single spaces, and case matters.',
      hint: 'split(" ") gives a List<String>. If the map does not containsKey the word yet, put 1, otherwise put the old count plus 1.',
      starter: 'public static Map<String, Integer> wordCount(String text) {\n    Map<String, Integer> counts = new Map<String, Integer>();\n    // your code here\n    return counts;\n}',
      solution: "public static Map<String, Integer> wordCount(String text) {\n    Map<String, Integer> counts = new Map<String, Integer>();\n    for (String word : text.split(' ')) {\n        if (counts.containsKey(word)) {\n            counts.put(word, counts.get(word) + 1);\n        } else {\n            counts.put(word, 1);\n        }\n    }\n    return counts;\n}",
      tests: [{ args: ['a b a'], expect: { a: 2, b: 1 } }, { args: ['cat'], expect: { cat: 1 } }, { args: ['to be or not to be'], expect: { to: 2, be: 2, or: 1, not: 1 } }]
    },
    {
      id: 'a8', title: 'Average, with decimals', level: 'Intermediate', fn: 'averageOf',
      ask: 'Write averageOf so it returns the average of the Integers as a Decimal, for example 2.5 for [2, 3]. Return 0 for an empty list.',
      hint: 'Integer division is easy to get wrong, so convert first: Decimal.valueOf(total) / numbers.size().',
      starter: 'public static Decimal averageOf(List<Integer> numbers) {\n    // your code here\n    return 0;\n}',
      solution: 'public static Decimal averageOf(List<Integer> numbers) {\n    if (numbers.isEmpty()) {\n        return 0;\n    }\n    Integer total = 0;\n    for (Integer n : numbers) {\n        total += n;\n    }\n    return Decimal.valueOf(total) / numbers.size();\n}',
      tests: [{ args: [[2, 3]], expect: 2.5 }, { args: [[]], expect: 0 }, { args: [[10, 20, 30]], expect: 20 }, { args: [[1, 2]], expect: 1.5 }]
    },
    {
      id: 'a9', title: 'Catch the error', level: 'Intermediate', fn: 'safeDivide',
      ask: 'Write safeDivide so it returns a divided by b, but returns -1 instead of failing when b is 0. Use try and catch.',
      hint: 'Dividing by zero throws a MathException. Catch it and return -1.',
      starter: 'public static Integer safeDivide(Integer a, Integer b) {\n    // your code here\n    return a / b;\n}',
      solution: 'public static Integer safeDivide(Integer a, Integer b) {\n    try {\n        return a / b;\n    } catch (MathException e) {\n        return -1;\n    }\n}',
      tests: [{ args: [10, 2], expect: 5 }, { args: [9, 3], expect: 3 }, { args: [5, 0], expect: -1 }]
    },
    {
      id: 'a10', title: 'Group into a map of lists', level: 'Advanced', fn: 'groupByLength',
      ask: 'Write groupByLength so it returns a Map<Integer, List<String>>: each key is a word length and each value is the words of that length, in their original order. This is the same pattern you use to group records by an Id in a trigger.',
      hint: 'For each word, if the map does not containsKey(length) yet, put a new List<String>(). Then get(length).add(word).',
      starter: 'public static Map<Integer, List<String>> groupByLength(List<String> words) {\n    Map<Integer, List<String>> groups = new Map<Integer, List<String>>();\n    // your code here\n    return groups;\n}',
      solution: 'public static Map<Integer, List<String>> groupByLength(List<String> words) {\n    Map<Integer, List<String>> groups = new Map<Integer, List<String>>();\n    for (String w : words) {\n        Integer len = w.length();\n        if (!groups.containsKey(len)) {\n            groups.put(len, new List<String>());\n        }\n        groups.get(len).add(w);\n    }\n    return groups;\n}',
      tests: [{ args: [['cat', 'dog', 'bird']], expect: { 3: ['cat', 'dog'], 4: ['bird'] } }, { args: [[]], expect: {} }, { args: [['a', 'bb', 'c', 'dd']], expect: { 1: ['a', 'c'], 2: ['bb', 'dd'] } }]
    },
    {
      id: 'a11', title: 'Fibonacci', level: 'Advanced', fn: 'fibonacci',
      ask: 'Write fibonacci so it returns the nth Fibonacci number, where fibonacci(0) is 0, fibonacci(1) is 1, and every later number is the sum of the two before it.',
      hint: 'A loop with two variables is faster than recursion, and Apex has a limit on stack depth.',
      starter: 'public static Integer fibonacci(Integer n) {\n    // your code here\n    return 0;\n}',
      solution: 'public static Integer fibonacci(Integer n) {\n    Integer a = 0;\n    Integer b = 1;\n    for (Integer i = 0; i < n; i++) {\n        Integer next = a + b;\n        a = b;\n        b = next;\n    }\n    return a;\n}',
      tests: [{ args: [0], expect: 0 }, { args: [1], expect: 1 }, { args: [10], expect: 55 }, { args: [20], expect: 6765 }]
    },
    {
      id: 'a12', title: 'Palindrome check', level: 'Advanced', fn: 'isPalindrome',
      ask: 'Write isPalindrome so it returns true when the text reads the same forwards and backwards, ignoring case and any spaces.',
      hint: 'Remove the spaces and lower-case the text, then compare it with its reverse().',
      starter: 'public static Boolean isPalindrome(String text) {\n    // your code here\n    return false;\n}',
      solution: "public static Boolean isPalindrome(String text) {\n    String cleaned = text.replace(' ', '').toLowerCase();\n    return cleaned == cleaned.reverse();\n}",
      tests: [{ args: ['Level'], expect: true }, { args: ['Apex'], expect: false }, { args: ['A man a plan a canal Panama'], expect: true }, { args: [''], expect: true }]
    }
  ];
  if (typeof module !== 'undefined' && module.exports) module.exports = list; else root.FN_APEX_CHALLENGES = list;
})(typeof window !== 'undefined' ? window : this);
