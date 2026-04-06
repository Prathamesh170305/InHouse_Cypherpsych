import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report
import joblib
import os
import json

MODEL_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'rf_model.pkl')
SCALER_PATH = os.path.join(os.path.dirname(__file__), '..', 'models', 'scaler.pkl')

FACTORS = [
    'risk_perception',
    'awareness_level',
    'impulsivity',
    'security_habits',
    'compliance_behavior',
    'decision_making'
]

# Factor weights in the composite score
FACTOR_WEIGHTS = {
    'risk_perception': 0.20,
    'awareness_level': 0.18,
    'impulsivity': 0.22,
    'security_habits': 0.18,
    'compliance_behavior': 0.12,
    'decision_making': 0.10
}

# Whether high Likert score = more vulnerable (True) or less vulnerable (False)
RISK_DIRECTION = {
    'risk_perception': False,   # High score = less vulnerable
    'awareness_level': False,   # High score = less vulnerable
    'impulsivity': True,        # High score = more vulnerable
    'security_habits': False,   # High score = less vulnerable
    'compliance_behavior': False,
    'decision_making': False
}

RECOMMENDATIONS = {
    'risk_perception': {
        'low': 'Excellent threat awareness. Continue regular security briefings and stay updated on emerging threats.',
        'medium': 'Improve threat recognition through phishing simulation exercises and security newsletters.',
        'high': 'Enroll in cybersecurity awareness training immediately. Focus on identifying social engineering tactics.',
        'critical': 'Urgent: Complete mandatory security awareness certification. Work closely with IT Security team.'
    },
    'awareness_level': {
        'low': 'Strong security knowledge. Consider becoming a security champion in your department.',
        'medium': 'Review current security policies and best practices. Complete a refresher course quarterly.',
        'high': 'Complete a structured cybersecurity fundamentals course within 30 days.',
        'critical': 'Immediate cybersecurity training required. Escalate to manager and IT Security.'
    },
    'impulsivity': {
        'low': 'Your thoughtful decision-making significantly reduces phishing and social engineering risk.',
        'medium': 'Practice the pause-and-verify technique. Count to 5 before clicking any unexpected links.',
        'high': 'High impulsivity significantly increases phishing risk. Enable email link scanning and URL preview tools.',
        'critical': 'Critical phishing vulnerability. Enable strict URL scanning, mandatory security prompts, and immediate training.'
    },
    'security_habits': {
        'low': 'Exemplary security hygiene. Your practices protect both you and your organization.',
        'medium': 'Enable 2FA on all critical accounts and use a password manager. Audit your current passwords.',
        'high': 'Immediately update all work passwords, enable MFA, and review which devices have account access.',
        'critical': 'Full security audit required. Change all passwords now, enable 2FA on every account, and run malware scan.'
    },
    'compliance_behavior': {
        'low': 'High policy compliance. You demonstrate the security culture the organization needs.',
        'medium': 'Review and recommit to security policies. Schedule quarterly compliance self-audits.',
        'high': 'Policy violations create measurable organizational risk. Schedule an immediate compliance review with IT.',
        'critical': 'Critical: Mandatory compliance training required. Policy violations are escalated to management.'
    },
    'decision_making': {
        'low': 'Excellent under-pressure decision-making. Low social engineering vulnerability.',
        'medium': 'Practice social engineering scenarios and build mental checklists for high-pressure situations.',
        'high': 'High social engineering vulnerability detected. Implement mandatory verification protocols for all requests.',
        'critical': 'Critical risk from social engineering. Mandatory scenario-based security training required immediately.'
    }
}


class CyberPsychScorer:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.model_loaded = False
        self._load_or_train_model()

    def _generate_synthetic_data(self, n_samples=2000):
        """Generate synthetic training data based on domain knowledge."""
        np.random.seed(42)
        data = []

        for _ in range(n_samples):
            # Generate realistic factor score distributions
            profile_type = np.random.choice(['low', 'medium', 'high', 'critical'],
                                             p=[0.25, 0.35, 0.25, 0.15])

            base_ranges = {
                'low': (0, 30),
                'medium': (25, 55),
                'high': (45, 75),
                'critical': (65, 100)
            }
            low, high = base_ranges[profile_type]

            sample = {}
            for factor in FACTORS:
                sample[factor] = np.clip(
                    np.random.normal((low + high) / 2, (high - low) / 6),
                    0, 100
                )

            # Add domain-specific correlations
            # Impulsivity and decision_making are correlated
            if sample['impulsivity'] > 60:
                sample['decision_making'] = min(100, sample['decision_making'] + np.random.uniform(0, 20))
            # Low awareness correlates with low risk perception
            if sample['awareness_level'] < 30:
                sample['risk_perception'] = max(0, sample['risk_perception'] - np.random.uniform(0, 15))

            # Calculate composite vulnerability score
            composite = sum(sample[f] * FACTOR_WEIGHTS[f] for f in FACTORS)
            composite = np.clip(composite + np.random.normal(0, 3), 0, 100)

            label = self._score_to_risk_level(composite)
            sample['label'] = label
            sample['composite'] = composite
            data.append(sample)

        return pd.DataFrame(data)

    def _score_to_risk_level(self, score):
        if score < 25:
            return 'low'
        elif score < 50:
            return 'medium'
        elif score < 75:
            return 'high'
        return 'critical'

    def _load_or_train_model(self):
        os.makedirs(os.path.dirname(MODEL_PATH), exist_ok=True)

        if os.path.exists(MODEL_PATH) and os.path.exists(SCALER_PATH):
            try:
                self.model = joblib.load(MODEL_PATH)
                self.scaler = joblib.load(SCALER_PATH)
                self.model_loaded = True
                print("✅ ML model loaded from disk")
                return
            except Exception as e:
                print(f"⚠️  Could not load model: {e}. Retraining...")

        print("🔄 Training ML model on synthetic data...")
        df = self._generate_synthetic_data(2000)

        X = df[FACTORS].values
        y = df['label'].values

        X_train, X_test, y_train, y_test = train_test_split(
            X, y, test_size=0.2, random_state=42, stratify=y
        )

        self.scaler = StandardScaler()
        X_train_scaled = self.scaler.fit_transform(X_train)
        X_test_scaled = self.scaler.transform(X_test)

        self.model = RandomForestClassifier(
            n_estimators=200,
            max_depth=10,
            min_samples_split=5,
            min_samples_leaf=2,
            class_weight='balanced',
            random_state=42,
            n_jobs=-1
        )
        self.model.fit(X_train_scaled, y_train)

        y_pred = self.model.predict(X_test_scaled)
        print("\n📊 Model Performance:")
        print(classification_report(y_test, y_pred))

        joblib.dump(self.model, MODEL_PATH)
        joblib.dump(self.scaler, SCALER_PATH)
        self.model_loaded = True
        print("✅ ML model trained and saved")

    def _calculate_factor_vulnerability_score(self, responses_by_factor, factor):
        """Convert Likert responses to vulnerability score (0-100)."""
        responses = responses_by_factor.get(factor, [])
        if not responses:
            return 50.0  # Default middle value

        values = [r['value'] for r in responses]
        avg = sum(values) / len(values)

        # For risk factors (higher Likert = more vulnerable)
        if RISK_DIRECTION[factor]:
            vuln_score = ((avg - 1) / 4) * 100
        else:
            # Protective factors (higher Likert = less vulnerable)
            vuln_score = ((5 - avg) / 4) * 100

        return round(np.clip(vuln_score, 0, 100), 2)

    def score(self, responses: list, user_id: str = None) -> dict:
        """Score an assessment and return full results."""
        # Group responses by factor
        responses_by_factor = {}
        for r in responses:
            factor = r['factor']
            if factor not in responses_by_factor:
                responses_by_factor[factor] = []
            responses_by_factor[factor].append(r)

        # Calculate per-factor vulnerability scores
        factor_vuln_scores = {}
        for factor in FACTORS:
            factor_vuln_scores[factor] = self._calculate_factor_vulnerability_score(
                responses_by_factor, factor
            )

        # Composite weighted vulnerability score
        composite_score = sum(
            factor_vuln_scores[f] * FACTOR_WEIGHTS[f]
            for f in FACTORS
        )
        composite_score = round(np.clip(composite_score, 0, 100), 1)

        # ML model prediction for risk level
        if self.model_loaded:
            feature_vector = np.array([[factor_vuln_scores[f] for f in FACTORS]])
            scaled_features = self.scaler.transform(feature_vector)
            ml_risk_level = self.model.predict(scaled_features)[0]
            ml_probabilities = self.model.predict_proba(scaled_features)[0]
            class_labels = self.model.classes_
            prob_dict = {cls: round(float(prob), 3) for cls, prob in zip(class_labels, ml_probabilities)}
        else:
            ml_risk_level = self._score_to_risk_level(composite_score)
            prob_dict = {}

        # Use composite score for final risk level (ML as confirmation)
        rule_based_risk = self._score_to_risk_level(composite_score)

        # Build factor scores with recommendations
        factor_scores = {}
        for factor in FACTORS:
            score = factor_vuln_scores[factor]
            risk_level = self._score_to_risk_level(score)
            factor_scores[factor] = {
                'score': round(score),
                'riskLevel': risk_level,
                'recommendation': RECOMMENDATIONS[factor][risk_level],
                'label': factor.replace('_', ' ').title()
            }

        # Threat profile
        threat_profile = {
            'phishing': round(
                factor_vuln_scores['impulsivity'] * 0.6 +
                factor_vuln_scores['risk_perception'] * 0.4
            ),
            'socialEngineering': round(
                factor_vuln_scores['decision_making'] * 0.5 +
                factor_vuln_scores['awareness_level'] * 0.3 +
                factor_vuln_scores['impulsivity'] * 0.2
            ),
            'insiderThreat': round(
                factor_vuln_scores['compliance_behavior'] * 0.6 +
                factor_vuln_scores['security_habits'] * 0.4
            ),
            'credentialCompromise': round(
                factor_vuln_scores['security_habits'] * 0.7 +
                factor_vuln_scores['awareness_level'] * 0.3
            ),
            'policyViolation': round(
                factor_vuln_scores['compliance_behavior'] * 0.8 +
                factor_vuln_scores['decision_making'] * 0.2
            )
        }

        # Top recommendations
        sorted_factors = sorted(FACTORS, key=lambda f: factor_vuln_scores[f], reverse=True)
        top_recommendations = [
            factor_scores[f]['recommendation']
            for f in sorted_factors[:4]
        ]

        return {
            'overallScore': round(composite_score),
            'riskLevel': rule_based_risk,
            'mlPredictedRisk': ml_risk_level,
            'mlConfidence': prob_dict,
            'factorScores': factor_scores,
            'threatProfile': threat_profile,
            'recommendations': top_recommendations,
            'scoringMethod': 'weighted_composite_with_rf_validation',
            'factorWeights': FACTOR_WEIGHTS
        }
