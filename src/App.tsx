import { Aperture } from 'lucide-react';
import { HashRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import { Header } from '@/components/Header';
import { ComposerPage } from '@/pages/ComposerPage';
import { ExplorePage } from '@/pages/ExplorePage';
import { LabsPage } from '@/pages/LabsPage';
import { LearnPage } from '@/pages/LearnPage';

function Footer() {
  return <footer className="border-t border-line px-4 py-8 sm:px-6 lg:px-10"><div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-4 text-xs text-muted sm:flex-row"><span className="flex items-center gap-2 text-bone"><Aperture size={14} className="text-accent" /> PromptFrame</span><p>Camera settings shown are prompt cues, not physical EXIF.</p><p>Built for static hosting · Assets stay local</p></div></footer>;
}

function NotFound() {
  return <main className="grid min-h-[70vh] place-items-center px-4 text-center"><div><p className="font-display text-8xl text-accent">404</p><h1 className="mt-3 font-display text-3xl">That frame is empty.</h1><Link to="/" className="mt-6 inline-block text-sm underline underline-offset-4">Return to gallery</Link></div></main>;
}

function AppRoutes() {
  const location = useLocation();
  return <div key={location.pathname} className="animate-page"><a href="#main-content" className="skip-link">Skip to content</a><Header /><div id="main-content"><Routes><Route path="/" element={<ExplorePage />} /><Route path="/labs" element={<LabsPage />} /><Route path="/composer" element={<ComposerPage />} /><Route path="/learn" element={<LearnPage />} /><Route path="*" element={<NotFound />} /></Routes></div><Footer /></div>;
}

export default function App() {
  return <HashRouter><AppRoutes /></HashRouter>;
}
