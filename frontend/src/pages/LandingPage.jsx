import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Activity, Brain, ChevronRight, Cpu, Droplets, FileText, Heart, MessageCircle, Scan, Upload } from 'lucide-react';

const features = [
  { icon: Activity, title: 'ECG Arrhythmia Detection', desc: 'Analyze ECG signals for irregular heart rhythms with 92% accuracy', color: '#EF4444', bg: '#FEF2F2' },
  { icon: Scan, title: 'Chest X-Ray Analysis', desc: 'Detect pneumonia, TB, and fractures with AI-powered image analysis', color: '#3B82F6', bg: '#EFF6FF' },
  { icon: Brain, title: 'Brain MRI Analysis', desc: 'Identify brain tumors and classify type with deep learning', color: '#8B5CF6', bg: '#F5F3FF' },
  { icon: Heart, title: 'Heart Disease Risk', desc: 'Predict cardiovascular risk from your medical parameters', color: '#EC4899', bg: '#FDF2F8' },
  { icon: Droplets, title: 'Diabetes Assessment', desc: 'Assess diabetes risk using clinical indicators', color: '#F59E0B', bg: '#FFFBEB' },
  { icon: MessageCircle, title: 'Symptom Chatbot', desc: 'Describe symptoms in plain English and get AI-powered guidance', color: '#10B981', bg: '#ECFDF5' },
];

const steps = [
  { num: 1, title: 'Upload or Input', desc: 'Upload medical scans or enter health parameters', icon: Upload },
  { num: 2, title: 'AI Analysis', desc: 'Our deep learning models analyze your data instantly', icon: Cpu },
  { num: 3, title: 'Get Report', desc: 'Download a detailed PDF report with recommendations', icon: FileText },
];

const stats = [
  { label: 'Accuracy', value: 92, suffix: '%' },
  { label: 'AI Models', value: 6, suffix: '' },
  { label: 'Instant Results', value: 100, suffix: '%' },
  { label: 'Private', value: 100, suffix: '%' },
];

const AnimatedCounter = ({ end, suffix, duration = 2 }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return undefined;
    let start = 0;
    const increment = end / (duration * 60);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 1000 / 60);
    return () => clearInterval(timer);
  }, [duration, end, isInView]);

  return <span ref={ref}>{count}{suffix}</span>;
};

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-white dark:bg-slate-950">
      <section className="relative overflow-hidden">
        <div className="gradient-bg-hero absolute inset-0 dark:opacity-20" />
        <div className="blob-blue" style={{ width: '500px', height: '500px', top: '-10%', right: '-5%' }} />
        <div className="blob-indigo" style={{ width: '400px', height: '400px', bottom: '-10%', left: '-5%' }} />

        <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-20 lg:px-8 lg:pb-36 lg:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-1.5 text-sm font-medium text-indigo-600 shadow-soft-xs backdrop-blur-sm dark:border-white/10 dark:bg-white/10 dark:text-indigo-300">
                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" /> AI-Powered Health Platform
              </div>
              <h1 className="mb-6 text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white md:text-6xl lg:text-7xl leading-[1.1]">
                Health insights
                <br />
                <span className="gradient-text">powered by AI</span>
              </h1>
              <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-slate-500 dark:text-slate-300 md:text-xl">
                Upload scans, describe symptoms, and get instant AI-driven health analysis with detailed medical reports.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                <Link to="/register" className="btn-primary text-base !px-8 !py-4">
                  Get Started Free <ChevronRight className="h-5 w-5" />
                </Link>
                <a href="#features" className="btn-secondary text-base !px-8 !py-4">
                  See How It Works
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-100 bg-white py-16 dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 md:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.1 }} className="text-center">
              <p className="gradient-text text-4xl font-bold md:text-5xl"><AnimatedCounter end={stat.value} suffix={stat.suffix} /></p>
              <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <section id="features" className="bg-slate-50/50 px-4 py-24 dark:bg-slate-900/60">
        <div className="mx-auto max-w-7xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-slate-900 dark:text-white">6 Powerful AI Health Modules</h2>
            <p className="mx-auto max-w-2xl text-lg text-slate-500 dark:text-slate-300">Comprehensive health analysis powered by state-of-the-art deep learning models</p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.08 }}>
                <Link to="/register" className="glass-card-hover block h-full p-6">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl" style={{ background: feature.bg }}>
                    <feature.icon className="h-6 w-6" style={{ color: feature.color }} />
                  </div>
                  <h3 className="mb-2 text-lg font-semibold text-slate-800 dark:text-white">{feature.title}</h3>
                  <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-300">{feature.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white px-4 py-24 dark:bg-slate-950">
        <div className="mx-auto max-w-5xl">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-16 text-center">
            <h2 className="mb-4 text-4xl font-bold text-slate-900 dark:text-white">How It Works</h2>
            <p className="text-lg text-slate-500 dark:text-slate-300">Three simple steps to AI-powered health insights</p>
          </motion.div>
          <div className="relative">
            <div className="absolute left-0 right-0 top-1/2 hidden h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-indigo-200 to-transparent md:block" />
            <div className="grid gap-8 md:grid-cols-3">
              {steps.map((step, index) => (
                <motion.div key={index} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.15 }} className="relative text-center">
                  <div className="relative z-10 mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-glow-blue">
                    <span className="text-2xl font-bold text-white">{step.num}</span>
                  </div>
                  <h3 className="mb-2 text-xl font-semibold text-slate-800 dark:text-white">{step.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-300">{step.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="px-4 py-20">
        <div className="glass-card mx-auto max-w-4xl p-12 text-center" style={{ background: 'linear-gradient(135deg, #EEF2FF, #E0E7FF)' }}>
          <h2 className="mb-4 text-3xl font-bold text-slate-900">Ready to get started?</h2>
          <p className="mx-auto mb-8 max-w-xl text-slate-600">Join thousands of users leveraging AI for better health insights.</p>
          <Link to="/register" className="btn-primary text-base !px-8 !py-4">Create Free Account <ChevronRight className="h-5 w-5" /></Link>
        </div>
      </section>

      <footer className="border-t border-slate-100 bg-slate-50 px-4 py-12 dark:border-white/10 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-3">
          <div>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600"><Heart className="h-5 w-5 text-white" /></div>
              <span className="text-lg font-bold text-slate-800 dark:text-white">HealthVision <span className="gradient-text">AI</span></span>
            </div>
            <p className="text-sm text-slate-400 dark:text-slate-500">AI-powered health analysis for everyone.</p>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#features" className="text-sm text-slate-400 transition-colors hover:text-indigo-500">Features</a></li>
              <li><a href="#how-it-works" className="text-sm text-slate-400 transition-colors hover:text-indigo-500">How It Works</a></li>
              <li><Link to="/register" className="text-sm text-slate-400 transition-colors hover:text-indigo-500">Sign Up</Link></li>
              <li><Link to="/login" className="text-sm text-slate-400 transition-colors hover:text-indigo-500">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-200">Disclaimer</h4>
            <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-500">HealthVision AI is not a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician.</p>
          </div>
        </div>
        <div className="mx-auto mt-8 max-w-7xl border-t border-slate-200 pt-8 text-center dark:border-white/10">
          <p className="text-xs text-slate-400 dark:text-slate-500">© {new Date().getFullYear()} HealthVision AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
