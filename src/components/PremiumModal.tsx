import React from 'react';
import { X, Check, Crown, Zap, Star } from 'lucide-react';
import { PREMIUM_FEATURES, PRICING } from '../utils/premiumManager';
import './PremiumModal.css';

interface PremiumModalProps {
    isOpen: boolean;
    onClose: () => void;
    highlightFeature?: string;
}

const PremiumModal: React.FC<PremiumModalProps> = ({ isOpen, onClose, highlightFeature }) => {
    if (!isOpen) return null;

    const handlePurchase = (productId: string) => {
        // TODO: Implement Google Play Billing
        console.log('Purchase:', productId);
        alert('Payment integration coming soon! This will connect to Google Play Billing.');

        // For testing, you can uncomment this:
        // import { premiumManager } from '../utils/premiumManager';
        // premiumManager.activateLifetimePremium();
        // onClose();
    };

    return (
        <>
            <div className="premium-backdrop" onClick={onClose} />
            <div className="premium-modal">
                <button className="premium-close" onClick={onClose}>
                    <X size={24} />
                </button>

                <div className="premium-header">
                    <div className="premium-icon">
                        <Crown size={48} />
                    </div>
                    <h1>Unlock Premium</h1>
                    <p>Get the most out of FinFlow with unlimited features</p>
                </div>

                <div className="premium-features">
                    <h3>Premium Features</h3>
                    <div className="features-grid">
                        {PREMIUM_FEATURES.map((feature) => (
                            <div
                                key={feature.id}
                                className={`feature-card ${highlightFeature === feature.id ? 'highlighted' : ''}`}
                            >
                                <div className="feature-icon">
                                    <Zap size={20} />
                                </div>
                                <div className="feature-content">
                                    <h4>{feature.name}</h4>
                                    <p>{feature.description}</p>
                                </div>
                                <Check size={20} className="feature-check" />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="premium-pricing">
                    <h3>Choose Your Plan</h3>

                    {/* Yearly Plan - Best Value */}
                    <div className="pricing-card recommended">
                        <div className="pricing-badge">
                            <Star size={16} />
                            Best Value
                        </div>
                        <div className="pricing-header">
                            <h4>{PRICING.yearly.title}</h4>
                            <div className="pricing-amount">
                                <span className="currency">$</span>
                                <span className="price">{PRICING.yearly.price}</span>
                                <span className="period">/year</span>
                            </div>
                            <p className="pricing-save">Save 40% vs monthly</p>
                        </div>
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={() => handlePurchase(PRICING.yearly.productId)}
                        >
                            Subscribe Yearly
                        </button>
                    </div>

                    {/* Lifetime Plan */}
                    <div className="pricing-card">
                        <div className="pricing-header">
                            <h4>{PRICING.lifetime.title}</h4>
                            <div className="pricing-amount">
                                <span className="currency">$</span>
                                <span className="price">{PRICING.lifetime.price}</span>
                                <span className="period">once</span>
                            </div>
                            <p className="pricing-description">{PRICING.lifetime.description}</p>
                        </div>
                        <button
                            className="btn btn-secondary btn-lg"
                            onClick={() => handlePurchase(PRICING.lifetime.productId)}
                        >
                            Buy Lifetime Access
                        </button>
                    </div>

                    {/* Monthly Plan */}
                    <div className="pricing-card">
                        <div className="pricing-header">
                            <h4>{PRICING.monthly.title}</h4>
                            <div className="pricing-amount">
                                <span className="currency">$</span>
                                <span className="price">{PRICING.monthly.price}</span>
                                <span className="period">/month</span>
                            </div>
                            <p className="pricing-description">{PRICING.monthly.description}</p>
                        </div>
                        <button
                            className="btn btn-secondary btn-lg"
                            onClick={() => handlePurchase(PRICING.monthly.productId)}
                        >
                            Subscribe Monthly
                        </button>
                    </div>
                </div>

                <div className="premium-benefits">
                    <div className="benefit">
                        <Check size={20} />
                        <span>7-day money-back guarantee</span>
                    </div>
                    <div className="benefit">
                        <Check size={20} />
                        <span>Cancel anytime (subscriptions)</span>
                    </div>
                    <div className="benefit">
                        <Check size={20} />
                        <span>All future updates included</span>
                    </div>
                </div>

                <div className="premium-footer">
                    <p>Payments processed securely by Google Play</p>
                </div>
            </div>
        </>
    );
};

export default PremiumModal;
