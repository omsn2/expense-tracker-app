/**
 * Enhanced NLP Parser for Voice/Text Commands
 * Provides intelligent context-aware parsing for natural language input
 */

export interface ParsedCommand {
    type: 'task' | 'expense' | 'income' | 'diary' | 'budget' | 'plan' | 'unknown';
    data: any;
    confidence: number;
    entities: ExtractedEntities;
}

export interface ExtractedEntities {
    amount?: number;
    category?: string;
    date?: Date;
    priority?: 'low' | 'medium' | 'high';
    mood?: 'great' | 'good' | 'okay' | 'bad' | 'terrible';
    description?: string;
    title?: string;
}

// Enhanced keyword patterns with context
const COMMAND_PATTERNS = {
    task: {
        keywords: ['task', 'todo', 'to do', 'remind', 'remember', 'need to', 'have to', 'must', 'should', 'complete', 'finish', 'work on'],
        negativeKeywords: ['spent', 'paid', 'received', 'earned', 'feel', 'feeling'],
        confidence: 0.9
    },
    expense: {
        keywords: ['spent', 'paid', 'bought', 'purchased', 'expense', 'cost', 'price', 'bill', 'charge'],
        negativeKeywords: ['received', 'earned', 'income', 'salary', 'task', 'feel'],
        confidence: 0.95
    },
    income: {
        keywords: ['received', 'earned', 'income', 'salary', 'got paid', 'payment', 'revenue', 'profit', 'gain'],
        negativeKeywords: ['spent', 'paid', 'expense', 'task', 'feel'],
        confidence: 0.95
    },
    diary: {
        keywords: ['feel', 'feeling', 'felt', 'diary', 'journal', 'today was', 'mood', 'emotion', 'happy', 'sad', 'great', 'terrible', 'wonderful', 'awful'],
        negativeKeywords: ['spent', 'paid', 'received', 'task', 'budget'],
        confidence: 0.85
    },
    budget: {
        keywords: ['budget', 'set budget', 'limit', 'allocate', 'plan to spend', 'monthly budget', 'spending limit'],
        negativeKeywords: ['spent', 'paid', 'received', 'task', 'feel'],
        confidence: 0.9
    },
    plan: {
        keywords: ['plan', 'trip', 'travel', 'vacation', 'holiday', 'event', 'project', 'goal'],
        negativeKeywords: ['spent', 'paid', 'received', 'task', 'feel', 'budget'],
        confidence: 0.85
    }
};

// Category mappings with synonyms
const CATEGORY_MAPPINGS = {
    expense: {
        'Food & Dining': ['food', 'lunch', 'dinner', 'breakfast', 'meal', 'restaurant', 'cafe', 'snack', 'groceries', 'grocery'],
        'Transportation': ['transport', 'taxi', 'uber', 'ola', 'bus', 'train', 'metro', 'fuel', 'petrol', 'gas', 'parking'],
        'Shopping': ['shopping', 'clothes', 'clothing', 'shoes', 'accessories', 'electronics', 'gadget', 'purchase'],
        'Entertainment': ['entertainment', 'movie', 'cinema', 'game', 'gaming', 'concert', 'show', 'streaming', 'netflix', 'spotify'],
        'Bills & Utilities': ['bill', 'utility', 'electricity', 'water', 'internet', 'phone', 'mobile', 'rent', 'maintenance'],
        'Healthcare': ['health', 'doctor', 'medicine', 'medical', 'hospital', 'clinic', 'pharmacy', 'checkup'],
        'Education': ['education', 'course', 'class', 'tuition', 'book', 'study', 'learning', 'training'],
        'Travel': ['travel', 'flight', 'hotel', 'accommodation', 'tour', 'sightseeing'],
        'Fitness': ['fitness', 'gym', 'workout', 'yoga', 'sports', 'exercise'],
        'Other': ['other', 'misc', 'miscellaneous']
    },
    income: {
        'Salary': ['salary', 'wage', 'paycheck', 'pay'],
        'Freelance': ['freelance', 'project', 'gig', 'contract', 'consulting'],
        'Investment': ['investment', 'dividend', 'interest', 'stock', 'mutual fund', 'return'],
        'Gift': ['gift', 'present', 'bonus'],
        'Other Income': ['other', 'misc', 'miscellaneous']
    }
};

// Priority detection
const PRIORITY_KEYWORDS = {
    high: ['urgent', 'important', 'critical', 'asap', 'high priority', 'immediately', 'crucial'],
    medium: ['medium priority', 'normal', 'moderate'],
    low: ['low priority', 'whenever', 'eventually', 'not urgent']
};

// Mood detection
const MOOD_KEYWORDS = {
    great: ['great', 'amazing', 'wonderful', 'excellent', 'fantastic', 'awesome', 'perfect', 'brilliant', 'superb'],
    good: ['good', 'happy', 'nice', 'pleasant', 'positive', 'cheerful', 'content'],
    okay: ['okay', 'ok', 'fine', 'alright', 'decent', 'average', 'normal'],
    bad: ['bad', 'sad', 'difficult', 'tough', 'hard', 'negative', 'unhappy', 'upset'],
    terrible: ['terrible', 'awful', 'horrible', 'worst', 'miserable', 'depressed', 'devastating']
};

/**
 * Extract amount from text with various formats
 */
export function extractAmount(text: string): number | undefined {
    const lowerText = text.toLowerCase();

    // Pattern 1: Number followed by currency
    const pattern1 = lowerText.match(/(\d+(?:,\d+)*(?:\.\d+)?)\s*(?:rupees?|rs\.?|inr|dollars?|\$|usd|euros?|€|pounds?|£)/i);
    if (pattern1) {
        return parseFloat(pattern1[1].replace(/,/g, ''));
    }

    // Pattern 2: Currency followed by number
    const pattern2 = lowerText.match(/(?:rupees?|rs\.?|inr|dollars?|\$|usd|euros?|€|pounds?|£)\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
    if (pattern2) {
        return parseFloat(pattern2[1].replace(/,/g, ''));
    }

    // Pattern 3: Just a number in context
    const pattern3 = lowerText.match(/(?:spent|paid|received|earned|cost|price|budget|worth)\s+(?:about|around|approximately)?\s*(\d+(?:,\d+)*(?:\.\d+)?)/i);
    if (pattern3) {
        return parseFloat(pattern3[1].replace(/,/g, ''));
    }

    return undefined;
}

/**
 * Extract category using fuzzy matching
 */
export function extractCategory(text: string, type: 'expense' | 'income'): string | undefined {
    const lowerText = text.toLowerCase();
    const mappings = CATEGORY_MAPPINGS[type];

    let bestMatch: string | undefined;
    let bestScore = 0;

    for (const [category, keywords] of Object.entries(mappings)) {
        for (const keyword of keywords) {
            if (lowerText.includes(keyword)) {
                const score = keyword.length; // Longer matches are better
                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = category;
                }
            }
        }
    }

    return bestMatch;
}

/**
 * Extract date from natural language
 */
export function extractDate(text: string): Date | undefined {
    const lowerText = text.toLowerCase();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (lowerText.includes('today')) {
        return new Date(today);
    }

    if (lowerText.includes('tomorrow')) {
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow;
    }

    if (lowerText.includes('yesterday')) {
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        return yesterday;
    }

    if (lowerText.includes('next week')) {
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        return nextWeek;
    }

    if (lowerText.includes('next month')) {
        const nextMonth = new Date(today);
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        return nextMonth;
    }

    // Pattern: "in X days"
    const inDaysMatch = lowerText.match(/in (\d+) days?/);
    if (inDaysMatch) {
        const days = parseInt(inDaysMatch[1]);
        const futureDate = new Date(today);
        futureDate.setDate(futureDate.getDate() + days);
        return futureDate;
    }

    // Pattern: "on Monday", "on Tuesday", etc.
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    for (let i = 0; i < dayNames.length; i++) {
        if (lowerText.includes(dayNames[i])) {
            const targetDay = i;
            const currentDay = today.getDay();
            let daysToAdd = targetDay - currentDay;
            if (daysToAdd <= 0) daysToAdd += 7; // Next occurrence
            const targetDate = new Date(today);
            targetDate.setDate(targetDate.getDate() + daysToAdd);
            return targetDate;
        }
    }

    return undefined;
}

/**
 * Extract priority from text
 */
export function extractPriority(text: string): 'low' | 'medium' | 'high' {
    const lowerText = text.toLowerCase();

    for (const keyword of PRIORITY_KEYWORDS.high) {
        if (lowerText.includes(keyword)) return 'high';
    }

    for (const keyword of PRIORITY_KEYWORDS.low) {
        if (lowerText.includes(keyword)) return 'low';
    }

    return 'medium';
}

/**
 * Extract mood from text
 */
export function extractMood(text: string): 'great' | 'good' | 'okay' | 'bad' | 'terrible' {
    const lowerText = text.toLowerCase();

    for (const [mood, keywords] of Object.entries(MOOD_KEYWORDS)) {
        for (const keyword of keywords) {
            if (lowerText.includes(keyword)) {
                return mood as 'great' | 'good' | 'okay' | 'bad' | 'terrible';
            }
        }
    }

    return 'okay';
}

/**
 * Determine command type using intelligent pattern matching
 */
export function detectCommandType(text: string): { type: string; confidence: number } {
    const lowerText = text.toLowerCase();
    const scores: { [key: string]: number } = {};

    for (const [type, pattern] of Object.entries(COMMAND_PATTERNS)) {
        let score = 0;

        // Check positive keywords
        for (const keyword of pattern.keywords) {
            if (lowerText.includes(keyword)) {
                score += pattern.confidence;
            }
        }

        // Penalize for negative keywords
        for (const negKeyword of pattern.negativeKeywords) {
            if (lowerText.includes(negKeyword)) {
                score -= 0.5;
            }
        }

        // Boost score if amount is present for financial commands
        if ((type === 'expense' || type === 'income' || type === 'budget') && extractAmount(text)) {
            score += 0.3;
        }

        scores[type] = Math.max(0, score);
    }

    // Find highest scoring type
    let bestType = 'unknown';
    let bestScore = 0;

    for (const [type, score] of Object.entries(scores)) {
        if (score > bestScore) {
            bestScore = score;
            bestType = type;
        }
    }

    return { type: bestType, confidence: bestScore };
}

/**
 * Clean and extract description
 */
export function extractDescription(text: string): string {
    let description = text.trim();

    // Remove common command prefixes
    const prefixes = [
        /^(?:my )?task is to /i,
        /^(?:i )?(?:need to|have to|must|should) /i,
        /^(?:i )?(?:spent|paid|bought) /i,
        /^(?:i )?(?:received|earned|got) /i,
        /^(?:i )?feel(?:ing)? /i,
        /^set budget (?:of|for) /i,
    ];

    for (const prefix of prefixes) {
        description = description.replace(prefix, '');
    }

    return description.trim();
}

/**
 * Main intelligent parser
 */
export function parseIntelligentCommand(text: string, categories: any[]): ParsedCommand {
    if (!text || text.trim().length === 0) {
        return { type: 'unknown', data: null, confidence: 0, entities: {} };
    }

    // Detect command type
    const { type, confidence } = detectCommandType(text);

    if (type === 'unknown' || confidence < 0.5) {
        return { type: 'unknown', data: null, confidence, entities: {} };
    }

    // Extract common entities
    const amount = extractAmount(text);
    const date = extractDate(text);
    const priority = extractPriority(text);
    const mood = extractMood(text);
    const description = extractDescription(text);

    const entities: ExtractedEntities = {
        amount,
        date,
        priority,
        mood,
        description
    };

    // Build command data based on type
    switch (type) {
        case 'task':
            return buildTaskCommand(text, entities);

        case 'expense':
            return buildExpenseCommand(text, entities, categories);

        case 'income':
            return buildIncomeCommand(text, entities, categories);

        case 'diary':
            return buildDiaryCommand(text, entities);

        case 'budget':
            return buildBudgetCommand(text, entities, categories);

        case 'plan':
            return buildPlanCommand(text, entities);

        default:
            return { type: 'unknown', data: null, confidence: 0, entities };
    }
}

function buildTaskCommand(text: string, entities: ExtractedEntities): ParsedCommand {
    const title = entities.description || text;

    return {
        type: 'task',
        data: {
            title: title.substring(0, 100),
            description: '',
            priority: entities.priority || 'medium',
            status: 'pending',
            dueDate: entities.date,
            category: 'work',
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        confidence: 0.9,
        entities
    };
}

function buildExpenseCommand(text: string, entities: ExtractedEntities, categories: any[]): ParsedCommand {
    const amount = entities.amount || 0;
    const category = extractCategory(text, 'expense') || 'Other';
    const categoryObj = categories.find(c => c.name === category && c.type === 'expense');

    // If category not found, try to find any expense category as fallback
    const fallbackCategory = categoryObj || categories.find(c => c.type === 'expense');

    // If still no expense category found, log error but continue with a placeholder
    if (!fallbackCategory) {
        console.error('No expense categories found in database. Expense transaction may fail.');
    }

    return {
        type: 'expense',
        data: {
            type: 'expense',
            amount,
            category: fallbackCategory?.name || 'Other',
            categoryId: fallbackCategory?.id || 0, // Use 0 to indicate missing category
            accountId: 1,
            description: entities.description || text,
            date: entities.date || new Date(),
            currency: 'INR',
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        confidence: amount > 0 ? 0.95 : 0.6,
        entities: { ...entities, category }
    };
}

function buildIncomeCommand(text: string, entities: ExtractedEntities, categories: any[]): ParsedCommand {
    const amount = entities.amount || 0;
    const category = extractCategory(text, 'income') || 'Other Income';
    const categoryObj = categories.find(c => c.name === category && c.type === 'income');

    // If category not found, try to find any income category as fallback
    const fallbackCategory = categoryObj || categories.find(c => c.type === 'income');

    // If still no income category found, log error but continue with a placeholder
    if (!fallbackCategory) {
        console.error('No income categories found in database. Income transaction may fail.');
    }

    return {
        type: 'income',
        data: {
            type: 'income',
            amount,
            category: fallbackCategory?.name || 'Other Income',
            categoryId: fallbackCategory?.id || 0, // Use 0 to indicate missing category
            accountId: 1,
            description: entities.description || text,
            date: entities.date || new Date(),
            currency: 'INR',
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        confidence: amount > 0 ? 0.95 : 0.6,
        entities: { ...entities, category }
    };
}

function buildDiaryCommand(text: string, entities: ExtractedEntities): ParsedCommand {
    const words = text.split(' ').slice(0, 6).join(' ');
    const title = words.length > 40 ? words.substring(0, 40) + '...' : words;

    return {
        type: 'diary',
        data: {
            title,
            content: text,
            mood: entities.mood || 'okay',
            date: entities.date || new Date(),
            tags: [],
            createdAt: new Date(),
            updatedAt: new Date()
        },
        confidence: 0.85,
        entities
    };
}

function buildBudgetCommand(text: string, entities: ExtractedEntities, categories: any[]): ParsedCommand {
    const amount = entities.amount || 0;
    const category = extractCategory(text, 'expense') || 'Other';
    const categoryObj = categories.find(c => c.name === category);

    return {
        type: 'budget',
        data: {
            categoryId: categoryObj?.id || 1,
            amount,
            period: 'monthly',
            startDate: new Date(),
            alertThreshold: 80,
            currency: 'INR'
        },
        confidence: amount > 0 ? 0.9 : 0.5,
        entities: { ...entities, category }
    };
}

function buildPlanCommand(text: string, entities: ExtractedEntities): ParsedCommand {
    const title = entities.description || text.substring(0, 50);

    return {
        type: 'plan',
        data: {
            title,
            description: text,
            type: 'goal',
            startDate: entities.date || new Date(),
            endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            budget: entities.amount || 0,
            spent: 0,
            currency: 'INR',
            status: 'planning',
            checklist: [],
            itinerary: [],
            notes: '',
            tags: [],
            holidaysUsed: 0,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        confidence: 0.8,
        entities
    };
}
