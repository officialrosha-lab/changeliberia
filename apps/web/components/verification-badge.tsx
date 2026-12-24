import React from 'react';
import {
  Shield,
  Zap,
  IdCard,
  Smartphone,
  Globe2,
  HelpCircle,
  Crown,
  Star,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface VerificationBadgeProps {
  trustScore?: number;
  verificationStatus?: 'UNVERIFIED' | 'VERIFIED_PHONE' | 'VERIFIED_ID' | 'DIASPORA';
  compact?: boolean;
  showLabel?: boolean;
}

function getTrustLevel(score: number): string {
  if (score >= 100) return 'Trusted Champion';
  if (score >= 50) return 'Verified Advocate';
  if (score >= 20) return 'Active Citizen';
  if (score >= 5) return 'New Signer';
  return 'Unverified';
}

function getTrustColor(score: number) {
  if (score >= 100) return { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-300 dark:border-amber-800', badge: 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300' };
  if (score >= 50) return { bg: 'bg-green-50 dark:bg-green-950/30', border: 'border-green-300 dark:border-green-800', badge: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' };
  if (score >= 20) return { bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-300 dark:border-blue-800', badge: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' };
  if (score >= 5) return { bg: 'bg-cyan-50 dark:bg-cyan-950/30', border: 'border-cyan-300 dark:border-cyan-800', badge: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900 dark:text-cyan-300' };
  return { bg: 'bg-gray-50 dark:bg-neutral-900', border: 'border-gray-300 dark:border-neutral-700', badge: 'bg-gray-100 text-gray-800 dark:bg-neutral-800 dark:text-neutral-200' };
}

const STATUS_ICONS: Record<string, LucideIcon> = {
  VERIFIED_ID: IdCard,
  VERIFIED_PHONE: Smartphone,
  DIASPORA: Globe2,
};

function getTrustTier(score: number): 'champion' | 'advocate' | 'citizen' | 'new' | 'none' {
  if (score >= 100) return 'champion';
  if (score >= 50) return 'advocate';
  if (score >= 20) return 'citizen';
  if (score >= 5) return 'new';
  return 'none';
}

const TRUST_ICONS: Record<ReturnType<typeof getTrustTier>, LucideIcon> = {
  champion: Crown,
  advocate: Star,
  citizen: CheckCircle2,
  new: ArrowRight,
  none: HelpCircle,
};

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({
  trustScore = 0,
  verificationStatus = 'UNVERIFIED',
  compact = false,
  showLabel = true,
}) => {
  const colors = getTrustColor(trustScore);
  const TrustIcon = TRUST_ICONS[getTrustTier(trustScore)];
  const StatusIcon = STATUS_ICONS[verificationStatus] ?? HelpCircle;

  if (compact) {
    return (
      <div className="inline-flex items-center gap-2">
        <TrustIcon className="h-5 w-5" aria-hidden />
        {showLabel && (
          <span className={`text-xs font-semibold px-2 py-1 rounded-full ${colors.badge}`}>
            {getTrustLevel(trustScore)}
          </span>
        )}
      </div>
    );
  }

  return (
    <div className={`rounded-lg border-2 ${colors.border} ${colors.bg} p-4`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-gray-700 dark:text-neutral-300" />
          <h3 className="font-bold text-gray-900 dark:text-white">Verification Status</h3>
        </div>
        <TrustIcon className="h-6 w-6" aria-hidden />
      </div>

      {/* Trust Level */}
      <div className="space-y-3">
        <div>
          <p className="text-xs text-gray-600 dark:text-neutral-400 uppercase tracking-wide">Trust Level</p>
          <p className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            {getTrustLevel(trustScore)}
            <span className={`text-xs font-mono px-2 py-0.5 rounded ${colors.badge}`}>
              {trustScore} points
            </span>
          </p>
        </div>

        {/* Progress Bar */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-gray-700 dark:text-neutral-300">Progress to Next Level</span>
            <span className="text-xs text-gray-600 dark:text-neutral-400">
              {trustScore >= 100
                ? (
                  <span className="inline-flex items-center gap-1">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
                    Maximum
                  </span>
                )
                : trustScore < 5
                  ? '5'
                  : trustScore < 20
                    ? '20'
                    : trustScore < 50
                      ? '50'
                      : '100'}{' '}
              points
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 dark:bg-neutral-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all"
              style={{
                width: `${trustScore >= 100 ? 100 : trustScore < 5 ? (trustScore / 5) * 100 : trustScore < 20 ? (trustScore / 20) * 100 : trustScore < 50 ? (trustScore / 50) * 100 : (trustScore / 100) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Verification Status */}
        <div className="border-t dark:border-neutral-700 pt-3">
          <p className="text-xs text-gray-600 dark:text-neutral-400 uppercase tracking-wide mb-2">Verified Info</p>
          <div className="flex items-center gap-2">
            <StatusIcon className="h-5 w-5" aria-hidden />
            <div>
              <p className="text-sm font-semibold text-gray-900 dark:text-white">
                {verificationStatus === 'VERIFIED_ID'
                  ? 'ID Verified'
                  : verificationStatus === 'VERIFIED_PHONE'
                    ? 'Phone Verified'
                    : verificationStatus === 'DIASPORA'
                      ? 'Diaspora Member'
                      : 'Not Verified'}
              </p>
              <p className="text-xs text-gray-600 dark:text-neutral-400">
                {verificationStatus === 'VERIFIED_ID'
                  ? 'Government ID verified'
                  : verificationStatus === 'VERIFIED_PHONE'
                    ? 'Phone number verified'
                    : verificationStatus === 'DIASPORA'
                      ? 'Verified diaspora member'
                      : 'Verify to earn trust'}
              </p>
            </div>
          </div>
        </div>

        {/* How to Earn Trust */}
        <div className="bg-white dark:bg-neutral-900 rounded-lg p-3 border dark:border-neutral-700">
          <p className="text-xs font-semibold text-gray-900 dark:text-white mb-2 flex items-center gap-1">
            <Zap className="w-4 h-4" /> How to earn trust
          </p>
          <ul className="text-xs text-gray-700 dark:text-neutral-300 space-y-1">
            <li>• Sign petitions (+1 per petition)</li>
            <li>• Verify phone number (+3)</li>
            <li>• Upload ID document (+10)</li>
            <li>• Refer others who sign (+5 per)</li>
            <li>• Active 7+ days (+2)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default VerificationBadge;
