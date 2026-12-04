import React, { useState } from 'react';
import { Check, Mail, MapPin, Clock } from 'lucide-react';
import { CULTURE_EDITORIAL_IMAGE, HERO_IMAGE, HOODIE_IMAGE } from '../data/seedCatalog';
import { SafeImage } from './SafeImage';

export const CulturePage: React.FC<{ onShopDrops: () => void }> = ({ onShopDrops }) => (
  <main className="bg-[#0B0B0D] py-12 lg:py-16">
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-12">
      <div className="max-w-3xl space-y-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4B13]">About Urban Archives</p>
        <h1 className="font-display text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#F4F4F4] leading-[0.95]">
          Designed Between Concrete Blocks &amp; Late Studio Sessions
        </h1>
        <p className="text-base text-[#D4D4D8] leading-relaxed">
          Urban Archives started with one clear goal: bring heavyweight 520gsm fleece, full-grain court footwear, and utilitarian carry directly to our local and global street community without inflated luxury markups.
        </p>
      </div>

      <div className="aspect-[16/9] overflow-hidden border border-[#222226]">
        <SafeImage
          src={CULTURE_EDITORIAL_IMAGE}
          alt="Urban Archives editorial squad"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          {
            title: '01. Material Integrity',
            body: 'Every fleece hoodie starts with enzyme-washed 520gsm French terry. Footwear uses full-grain leather and high-abrasion cupsoles.',
          },
          {
            title: '02. Friday Drop Cadence',
            body: 'Numbered seasonal capsules release every Friday in controlled quantities so craft and quality control stay uncompromised.',
          },
          {
            title: '03. Built For Local & Global Streets',
            body: 'From Harare flagship pickup to regional courier routes and worldwide express, every parcel ships tracked and serialized.',
          },
        ].map((pillar) => (
          <div key={pillar.title} className="bg-[#121214] border border-[#222226] p-6 space-y-2">
            <h2 className="font-display text-xl uppercase text-[#F4F4F4]">{pillar.title}</h2>
            <p className="text-sm text-[#A1A1AA] leading-relaxed">{pillar.body}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-[#151517] border border-[#222226] p-6 sm:p-10">
        <div className="space-y-4">
          <h2 className="font-display text-3xl uppercase text-[#F4F4F4]">Explore Drop 04</h2>
          <p className="text-sm text-[#D4D4D8]">
            Discover the latest high-tops, 300gsm Distorted Reality graphic tees, and recovery slides.
          </p>
          <button
            type="button"
            onClick={onShopDrops}
            className="px-7 py-3.5 bg-[#FF4B13] text-[#080808] font-display text-sm font-bold uppercase tracking-wider"
          >
            Shop Latest Collection
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="aspect-[3/4] overflow-hidden">
            <SafeImage src={HERO_IMAGE} alt="Streetwear campaign" className="w-full h-full object-cover" />
          </div>
          <div className="aspect-[3/4] overflow-hidden">
            <SafeImage src={HOODIE_IMAGE} alt="Heavyweight fleece" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  </main>
);

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Sizing & Product Enquiry');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setStatus('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      if (!res.ok) throw new Error('Failed');
      setStatus('sent');
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setStatus('error');
    }
  };

  return (
    <main className="bg-[#0B0B0D] py-12 lg:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#FF4B13]">Customer Support</p>
            <h1 className="font-display text-4xl font-bold uppercase text-[#F4F4F4] mt-1">
              Contact &amp; Flagship Hub
            </h1>
            <p className="text-sm text-[#A1A1AA] mt-2">
              Questions on sneaker sizing, courier timelines, or wholesale collaborations? Reach our studio team directly.
            </p>
          </div>

          <div className="space-y-4 text-sm text-[#D4D4D8]">
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-[#FF4B13] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#F4F4F4]">Harare Flagship &amp; Dispatch</p>
                <p className="text-xs text-[#A1A1AA]">14 Samora Machel Ave, Block 4, Harare</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#FF4B13] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#F4F4F4]">Dispatch &amp; Pickup Hours</p>
                <p className="text-xs text-[#A1A1AA]">Mon–Sat: 09:00 – 18:00 CAT</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#FF4B13] mt-1 shrink-0" />
              <div>
                <p className="font-semibold text-[#F4F4F4]">Support Desk</p>
                <p className="text-xs text-[#A1A1AA]">support@urbanarchives.store</p>
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 bg-[#121214] border border-[#222226] p-6 sm:p-8 space-y-4">
          <h2 className="font-display text-2xl uppercase text-[#F4F4F4]">Send A Message</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Your Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A1A1AA] mb-1">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Topic</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
            >
              <option>Sizing &amp; Product Enquiry</option>
              <option>Order Status &amp; Delivery</option>
              <option>Returns &amp; Size Exchange</option>
              <option>Stockist &amp; Press</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[#A1A1AA] mb-1">Message *</label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3 py-2.5 bg-[#080808] border border-[#27272A] text-sm text-[#F4F4F4]"
            />
          </div>
          <div className="flex items-center gap-4">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="px-7 py-3 bg-[#FF4B13] text-[#080808] font-display text-sm font-bold uppercase tracking-wider"
            >
              {status === 'sending' ? 'Sending...' : 'Send Enquiry'}
            </button>
            {status === 'sent' && (
              <span className="text-xs text-[#D5F52B] flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Enquiry logged — we reply within 24h.
              </span>
            )}
            {status === 'error' && <span className="text-xs text-[#FF4B13]">Could not send message.</span>}
          </div>
        </form>
      </div>
    </main>
  );
};
