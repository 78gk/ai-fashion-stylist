
export interface ShoppingSuggestion {
    item: string;
    reason: string;
}

export interface FashionAdvice {
    outfitCombinations: string[];
    shoppingSuggestions: ShoppingSuggestion[];
}
