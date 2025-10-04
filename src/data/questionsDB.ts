import type { Question } from '../types/types';

interface QuestionsDatabase {
  easy: Question[];
  medium: Question[];
  hard: Question[];
}

export const questionsDB: QuestionsDatabase = {
  easy: [
    {
      id: 'easy1',
      title: 'Two Sum',
      difficulty: 'Easy',
      description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.',
      examples: [
        'Input: nums = [2,7,11,15], target = 9\nOutput: [0,1]\nExplanation: Because nums[0] + nums[1] == 9, we return [0, 1].',
        'Input: nums = [3,2,4], target = 6\nOutput: [1,2]',
        'Input: nums = [3,3], target = 6\nOutput: [0,1]'
      ]
    },
    {
      id: 'easy2',
      title: 'Valid Parentheses',
      difficulty: 'Easy',
      description: 'Given a string s containing just the characters \'(\', \')\', \'{\', \'}\', \'[\' and \']\', determine if the input string is valid.\n\nAn input string is valid if:\n1. Open brackets must be closed by the same type of brackets.\n2. Open brackets must be closed in the correct order.\n3. Every close bracket has a corresponding open bracket of the same type.',
      examples: [
        'Input: s = "()"\nOutput: true',
        'Input: s = "()[]{}"\nOutput: true',
        'Input: s = "(]"\nOutput: false'
      ]
    }
  ],
  medium: [
    {
      id: 'med1',
      title: 'Longest Substring Without Repeating Characters',
      difficulty: 'Medium',
      description: 'Given a string s, find the length of the longest substring without repeating characters.\n\nA substring is a contiguous non-empty sequence of characters within a string.',
      examples: [
        'Input: s = "abcabcbb"\nOutput: 3\nExplanation: The answer is "abc", with the length of 3.',
        'Input: s = "bbbbb"\nOutput: 1\nExplanation: The answer is "b", with the length of 1.',
        'Input: s = "pwwkew"\nOutput: 3\nExplanation: The answer is "wke", with the length of 3.'
      ]
    }
  ],
  hard: [
    {
      id: 'hard1',
      title: 'Median of Two Sorted Arrays',
      difficulty: 'Hard',
      description: 'Given two sorted arrays nums1 and nums2 of size m and n respectively, return the median of the two sorted arrays.\n\nThe overall run time complexity should be O(log (m+n)).',
      examples: [
        'Input: nums1 = [1,3], nums2 = [2]\nOutput: 2.00000\nExplanation: merged array = [1,2,3] and median is 2.',
        'Input: nums1 = [1,2], nums2 = [3,4]\nOutput: 2.50000\nExplanation: merged array = [1,2,3,4] and median is (2 + 3) / 2 = 2.5.'
      ]
    }
  ]
};
