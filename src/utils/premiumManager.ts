/**
 * Premium Features Manager
 * Handles premium subscription status and feature access
 */

export type PremiumTier = 'free' | 'premium';

export interface PremiumStatus {
    tier: PremiumTier;
    isLifetime: boolean;
    subscriptionEndDate?: Date;
    purchaseDate?: Date;
}

export interface PremiumFeature {
    id: string;
    name: string;
    description: string;
    icon: string;
    requiredTier: PremiumTier;
}

// Premium features configuration
export const PREMIUM_FEATURES: PremiumFeature[] = [
    {
        id: 'unlimited_voice_commands',
        name: 'Unlimited AI Voice Commands',
        description: 'Use voice commands as much as you want, no daily limits',
        icon: 'Mic',
        requiredTier: 'premium'
    },
    {
        id: 'advanced_analytics',
        name: 'Advanced Analytics',
        description: 'Detailed reports, trends, forecasting, and insights',
        icon: 'TrendingUp',
        requiredTier: 'premium'
    },
    {
        id: 'export_data',
        name: 'Export Data',
        description: 'Export to CSV, PDF, and Excel formats',
        icon: 'Download',
        requiredTier: 'premium'
    },
    {
        id: 'custom_categories',
        name: 'Custom Categories',
        description: 'Create unlimited custom expense and income categories',
        icon: 'FolderPlus',
        requiredTier: 'premium'
    },
    {
        id: 'advanced_budgets',
        name: 'Advanced Budgets',
        description: 'Multiple budgets, rollover, and smart alerts',
        icon: 'Target',
        requiredTier: 'premium'
    },
    {
        id: 'premium_themes',
        name: 'Premium Themes',
        description: 'Exclusive dark/light themes and custom colors',
        icon: 'Palette',
        requiredTier: 'premium'
    },
    {
        id: 'cloud_backup',
        name: 'Cloud Backup',
        description: 'Sync your data across devices (coming soon)',
        icon: 'Cloud',
        requiredTier: 'premium'
    },
    {
        id: 'priority_support',
        name: 'Priority Support',
        description: 'Get help faster with priority email support',
        icon: 'Headphones',
        requiredTier: 'premium'
    }
];

// Voice command usage limits
export const VOICE_COMMAND_LIMITS = {
    free: 10, // 10 commands per day
    premium: -1 // unlimited
};

// Pricing configuration
export const PRICING = {
    lifetime: {
        productId: 'premium_lifetime',
        price: 4.99,
        currency: 'USD',
        title: 'Lifetime Premium',
        description: 'One-time payment, lifetime access'
    },
    monthly: {
        productId: 'premium_monthly',
        price: 1.99,
        currency: 'USD',
        title: 'Monthly Premium',
        description: 'Billed monthly, cancel anytime'
    },
    yearly: {
        productId: 'premium_yearly',
        price: 14.99,
        currency: 'USD',
        title: 'Yearly Premium',
        description: 'Save 40%! Billed annually'
    }
};

class PremiumManager {
    private static instance: PremiumManager;
    private premiumStatus: PremiumStatus;
    private voiceCommandUsageKey = 'voice_command_usage';
    private premiumStatusKey = 'premium_status';

    private constructor() {
        // Load premium status from localStorage
        this.premiumStatus = this.loadPremiumStatus();
    }

    public static getInstance(): PremiumManager {
        if (!PremiumManager.instance) {
            PremiumManager.instance = new PremiumManager();
        }
        return PremiumManager.instance;
    }

    private loadPremiumStatus(): PremiumStatus {
        const stored = localStorage.getItem(this.premiumStatusKey);
        if (stored) {
            const parsed = JSON.parse(stored);
            return {
                ...parsed,
                subscriptionEndDate: parsed.subscriptionEndDate ? new Date(parsed.subscriptionEndDate) : undefined,
                purchaseDate: parsed.purchaseDate ? new Date(parsed.purchaseDate) : undefined
            };
        }
        return {
            tier: 'free',
            isLifetime: false
        };
    }

    private savePremiumStatus(): void {
        localStorage.setItem(this.premiumStatusKey, JSON.stringify(this.premiumStatus));
    }

    public isPremium(): boolean {
        if (this.premiumStatus.tier === 'free') return false;

        // Check if lifetime
        if (this.premiumStatus.isLifetime) return true;

        // Check if subscription is still valid
        if (this.premiumStatus.subscriptionEndDate) {
            return new Date() < this.premiumStatus.subscriptionEndDate;
        }

        return false;
    }

    public getPremiumStatus(): PremiumStatus {
        return { ...this.premiumStatus };
    }

    public hasFeatureAccess(featureId: string): boolean {
        const feature = PREMIUM_FEATURES.find(f => f.id === featureId);
        if (!feature) return true; // Unknown feature, allow access

        if (feature.requiredTier === 'free') return true;

        return this.isPremium();
    }

    // Voice command usage tracking
    public canUseVoiceCommand(): boolean {
        if (this.isPremium()) return true;

        const usage = this.getVoiceCommandUsageToday();
        return usage < VOICE_COMMAND_LIMITS.free;
    }

    public incrementVoiceCommandUsage(): void {
        if (this.isPremium()) return; // No limits for premium

        const today = this.getTodayKey();
        const usageData = this.getVoiceCommandUsageData();

        if (!usageData[today]) {
            usageData[today] = 0;
        }

        usageData[today]++;
        localStorage.setItem(this.voiceCommandUsageKey, JSON.stringify(usageData));
    }

    public getVoiceCommandUsageToday(): number {
        const today = this.getTodayKey();
        const usageData = this.getVoiceCommandUsageData();
        return usageData[today] || 0;
    }

    public getRemainingVoiceCommands(): number {
        if (this.isPremium()) return -1; // unlimited

        const used = this.getVoiceCommandUsageToday();
        return Math.max(0, VOICE_COMMAND_LIMITS.free - used);
    }

    private getVoiceCommandUsageData(): { [date: string]: number } {
        const stored = localStorage.getItem(this.voiceCommandUsageKey);
        if (stored) {
            return JSON.parse(stored);
        }
        return {};
    }

    private getTodayKey(): string {
        const today = new Date();
        return `${today.getFullYear()}-${today.getMonth() + 1}-${today.getDate()}`;
    }

    // Premium activation (called after successful purchase)
    public activateLifetimePremium(): void {
        this.premiumStatus = {
            tier: 'premium',
            isLifetime: true,
            purchaseDate: new Date()
        };
        this.savePremiumStatus();
    }

    public activateSubscription(endDate: Date): void {
        this.premiumStatus = {
            tier: 'premium',
            isLifetime: false,
            subscriptionEndDate: endDate,
            purchaseDate: new Date()
        };
        this.savePremiumStatus();
    }

    public deactivatePremium(): void {
        this.premiumStatus = {
            tier: 'free',
            isLifetime: false
        };
        this.savePremiumStatus();
    }

    // For testing purposes
    public setTestPremium(enabled: boolean): void {
        if (enabled) {
            this.activateLifetimePremium();
        } else {
            this.deactivatePremium();
        }
    }
}

export const premiumManager = PremiumManager.getInstance();
