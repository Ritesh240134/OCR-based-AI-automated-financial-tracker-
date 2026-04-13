import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { DisplayLg, HeadlineSm, TitleMd, BodyMd, LabelSm } from '../components/Typography';
import { GlassCard, SolidCard } from '../components/Cards';
import { useCountUp } from '../hooks/useCountUp';
import {
  User, Shield, CreditCard, Globe, Bell,
  Fingerprint, Smartphone, Mail, ChevronRight,
  Crown, Lock, Eye, EyeOff, ExternalLink, Palette
} from 'lucide-react';

// --- Animated Stat ---
const ProfileStat: React.FC<{ label: string; value: number; prefix?: string; suffix?: string; delay?: number }> = ({
  label, value, prefix = '', suffix = '', delay = 0,
}) => {
  const { display } = useCountUp({ end: value, duration: 1400, decimals: 0, prefix, suffix, delay });
  return (
    <div className="text-center">
      <p className="font-manrope text-2xl font-extrabold text-text-primary">{display}</p>
      <p className="text-xs font-inter text-text-muted mt-1 uppercase tracking-wider">{label}</p>
    </div>
  );
};

// --- Toggle Switch ---
const ToggleSwitch: React.FC<{ enabled: boolean; onChange: () => void }> = ({ enabled, onChange }) => (
  <button
    onClick={onChange}
    className={`relative w-12 h-7 rounded-full transition-all duration-300 ${
      enabled
        ? 'bg-accent shadow-glow'
        : 'bg-bg-elevated border border-border'
    }`}
  >
    <motion.div
      layout
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`absolute top-1 w-5 h-5 rounded-full shadow-md ${
        enabled
          ? 'left-6 bg-white'
          : 'left-1 bg-text-muted'
      }`}
    />
  </button>
);

// --- Security Setting Row ---
const SecurityRow: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  onChange: () => void;
}> = ({ icon, title, description, enabled, onChange }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-bg-card/50 hover:bg-bg-hover transition-all">
    <div className="p-2.5 rounded-xl bg-bg-elevated border border-border text-accent-glow shrink-0">
      {icon}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-inter font-semibold text-text-primary">{title}</p>
      <p className="text-xs font-inter text-text-muted mt-0.5">{description}</p>
    </div>
    <ToggleSwitch enabled={enabled} onChange={onChange} />
  </div>
);

// --- Linked Account Card ---
const LinkedAccount: React.FC<{
  name: string;
  last4: string;
  type: string;
  color: string;
  icon: React.ReactNode;
}> = ({ name, last4, type, color, icon }) => (
  <div className="flex items-center gap-4 p-4 rounded-xl border border-border bg-bg-card/50 hover:bg-bg-hover hover:border-border-subtle transition-all group cursor-pointer">
    <div className="p-2.5 rounded-xl border border-border shrink-0" style={{ background: `${color}15` }}>
      <span style={{ color }}>{icon}</span>
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-sm font-inter font-semibold text-text-primary">{name}</p>
      <p className="text-xs font-inter text-text-muted">•••• {last4} · {type}</p>
    </div>
    <ChevronRight size={16} className="text-text-muted group-hover:text-text-primary transition-colors" />
  </div>
);

export const Settings: React.FC = () => {
  const [twoFA, setTwoFA] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [loginAlerts, setLoginAlerts] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [showBalance, setShowBalance] = useState(true);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-8 pb-12 max-w-5xl mx-auto"
    >
      {/* Header */}
      <header>
        <DisplayLg><span className="text-gradient">Settings</span></DisplayLg>
        <BodyMd className="mt-2 text-base">Manage your account, security, and preferences.</BodyMd>
      </header>

      {/* ===== Profile Card ===== */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <GlassCard className="relative overflow-hidden">
          {/* Decorative glow */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/[0.06] rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-cyan/[0.04] rounded-full blur-[80px] pointer-events-none" />

          <div className="flex flex-col md:flex-row items-center gap-6 relative z-10">
            {/* Avatar with animated ring */}
            <div className="relative">
              <div className="avatar-ring w-28 h-28 rounded-full p-[3px]">
                <div className="w-full h-full rounded-full bg-bg-elevated flex items-center justify-center">
                  <User size={40} className="text-text-muted" />
                </div>
              </div>
              {/* Tier badge */}
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 bg-accent-gradient rounded-full shadow-glow tier-badge">
                <Crown size={10} className="text-white" />
                <span className="text-[10px] font-inter font-bold text-white uppercase tracking-wider">Platinum</span>
              </div>
            </div>

            <div className="flex-1 text-center md:text-left">
              <h2 className="font-manrope text-2xl font-bold text-text-primary">Ritesh Patel</h2>
              <p className="text-sm font-inter text-text-muted mt-1">ritesh.patel@equityreserve.io</p>
              <p className="text-xs font-inter text-accent-glow mt-2">Member since January 2024</p>
            </div>

            {/* Quick stats */}
            <div className="flex gap-8 md:gap-10">
              <ProfileStat label="Transactions" value={847} delay={200} />
              <ProfileStat label="Months Active" value={14} delay={350} />
              <ProfileStat label="Savings Rate" value={31} suffix="%" delay={500} />
            </div>
          </div>
        </GlassCard>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ===== Security Settings ===== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-5">
              <Shield size={18} className="text-accent-glow" />
              <HeadlineSm>Security</HeadlineSm>
            </div>
            <div className="space-y-3">
              <SecurityRow
                icon={<Smartphone size={18} />}
                title="Two-Factor Authentication"
                description="Require a code from your authenticator app"
                enabled={twoFA}
                onChange={() => setTwoFA(!twoFA)}
              />
              <SecurityRow
                icon={<Fingerprint size={18} />}
                title="Biometric Login"
                description="Use fingerprint or Face ID to sign in"
                enabled={biometric}
                onChange={() => setBiometric(!biometric)}
              />
              <SecurityRow
                icon={<Lock size={18} />}
                title="Login Alerts"
                description="Get notified of new sign-ins to your account"
                enabled={loginAlerts}
                onChange={() => setLoginAlerts(!loginAlerts)}
              />
              <SecurityRow
                icon={showBalance ? <Eye size={18} /> : <EyeOff size={18} />}
                title="Show Balances"
                description="Display account balances on dashboard"
                enabled={showBalance}
                onChange={() => setShowBalance(!showBalance)}
              />
            </div>
          </GlassCard>
        </motion.div>

        {/* ===== Notifications ===== */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <GlassCard className="h-full">
            <div className="flex items-center gap-2 mb-5">
              <Bell size={18} className="text-accent-glow" />
              <HeadlineSm>Notifications</HeadlineSm>
            </div>
            <div className="space-y-3">
              <SecurityRow
                icon={<Mail size={18} />}
                title="Email Notifications"
                description="Receive weekly summaries and alerts via email"
                enabled={emailNotifs}
                onChange={() => setEmailNotifs(!emailNotifs)}
              />
              <SecurityRow
                icon={<Bell size={18} />}
                title="Push Notifications"
                description="Get real-time alerts on your mobile device"
                enabled={pushNotifs}
                onChange={() => setPushNotifs(!pushNotifs)}
              />
            </div>

            {/* Preferences */}
            <div className="mt-6 pt-5 border-t border-border">
              <div className="flex items-center gap-2 mb-4">
                <Palette size={18} className="text-accent-glow" />
                <HeadlineSm>Preferences</HeadlineSm>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-bg-card/50">
                  <div className="flex items-center gap-3">
                    <Globe size={18} className="text-text-muted" />
                    <div>
                      <p className="text-sm font-inter font-semibold text-text-primary">Currency</p>
                      <p className="text-xs font-inter text-text-muted">Display currency for amounts</p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-xs font-inter font-semibold text-text-primary">
                    USD ($)
                  </span>
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl border border-border bg-bg-card/50">
                  <div className="flex items-center gap-3">
                    <Palette size={18} className="text-text-muted" />
                    <div>
                      <p className="text-sm font-inter font-semibold text-text-primary">Theme</p>
                      <p className="text-xs font-inter text-text-muted">Interface appearance</p>
                    </div>
                  </div>
                  <span className="px-3 py-1.5 bg-accent/10 border border-accent/20 rounded-lg text-xs font-inter font-semibold text-accent-glow">
                    Dark Mode
                  </span>
                </div>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>

      {/* ===== Linked Accounts ===== */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <GlassCard>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <CreditCard size={18} className="text-accent-glow" />
              <HeadlineSm>Linked Accounts</HeadlineSm>
            </div>
            <button className="flex items-center gap-1.5 text-accent text-xs font-inter font-semibold hover:text-accent-glow transition-colors px-3 py-1.5 rounded-lg hover:bg-accent/10">
              <ExternalLink size={12} /> Link New
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <LinkedAccount
              name="Chase Sapphire Reserve"
              last4="4829"
              type="Credit Card"
              color="#0ea5e9"
              icon={<CreditCard size={18} />}
            />
            <LinkedAccount
              name="Bank of America"
              last4="7732"
              type="Checking Account"
              color="#34d399"
              icon={<CreditCard size={18} />}
            />
            <LinkedAccount
              name="Fidelity Investments"
              last4="1156"
              type="Brokerage"
              color="#f59e0b"
              icon={<CreditCard size={18} />}
            />
            <LinkedAccount
              name="Marcus by Goldman Sachs"
              last4="9901"
              type="Savings Account"
              color="#818cf8"
              icon={<CreditCard size={18} />}
            />
          </div>
        </GlassCard>
      </motion.div>

      {/* Footer */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="text-center space-y-2"
      >
        <div className="h-px w-full section-divider" />
        <p className="text-[11px] font-inter text-text-muted/50 pb-4">
          Equity Reserve v2.0 • Account ID: ER-284719 • Last synced {new Date().toLocaleTimeString()}
        </p>
      </motion.div>
    </motion.div>
  );
};
