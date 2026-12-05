import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PORTFOLIO_DATA } from '../data/portfolioData';
import {
  buildChatHistoryPayload,
  buildChatTranscriptSummary,
  buildEmailMailtoUrl,
  buildMeetingSummaryText,
  buildPrintableCvHtml,
  buildWhatsAppUrl,
  computeInitials,
  detectConversationLanguage,
  extractSupportActions,
  filterFaqItems,
  filterGalleryItems,
  generateInstantSupportReply,
  getContactEmails,
  isValidPdfBytes,
  mergePortfolioDataWithDefaults,
  normalizeExternalUrl,
  parseChatBlocks,
  parseJsonResponseSafe,
  validateMeetingForm,
  validateReviewForm,
  verifyOwnerPasscode,
} from './portfolioLogic';

test('filterGalleryItems returns all items when category is all and filters by category', () => {
  const all = filterGalleryItems(DEFAULT_PORTFOLIO_DATA.gallery, 'all');
  assert.equal(all.length, DEFAULT_PORTFOLIO_DATA.gallery.length);

  const setupOnly = filterGalleryItems(DEFAULT_PORTFOLIO_DATA.gallery, 'setup');
  assert.ok(setupOnly.length >= 1);
  assert.ok(setupOnly.every((item) => item.category === 'setup'));
});

test('validateMeetingForm rejects empty required fields and accepts valid input', () => {
  const invalid = validateMeetingForm(
    {
      name: '',
      organization: '',
      contact: '',
      topic: 'Job Interview',
      date: '',
      timeSlot: '',
      notes: '',
    },
    'en'
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.contact);
  assert.ok(invalid.errors.date);
  assert.ok(invalid.errors.timeSlot);

  const valid = validateMeetingForm(
    {
      name: 'Tariqul Islam',
      organization: 'Apex Commerce',
      contact: '+8801700000000',
      topic: 'E-Commerce & Page Moderation',
      date: '2026-12-01',
      timeSlot: '11:00 AM BST',
      notes: 'Looking for a page admin.',
    },
    'en'
  );
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('buildWhatsAppUrl and buildEmailMailtoUrl format destinations accurately', () => {
  const summary = buildMeetingSummaryText(
    {
      name: 'Tariqul Islam',
      organization: 'Apex Commerce',
      contact: '+8801700000000',
      topic: 'Graphic Design',
      date: '2026-12-01',
      timeSlot: '03:00 PM BST',
      notes: 'Brand campaign',
    },
    'en'
  );
  const waUrl = buildWhatsAppUrl('+8801752736311', summary);
  assert.ok(waUrl.startsWith('https://wa.me/8801752736311?text='));
  assert.ok(waUrl.includes(encodeURIComponent('Tariqul Islam')));

  const mailUrl = buildEmailMailtoUrl(
    'mohammadibrahimbd23@gmail.com',
    'Meeting Request',
    summary
  );
  assert.ok(mailUrl.startsWith('mailto:mohammadibrahimbd23@gmail.com?subject='));
});

test('courses strictly exclude driving and mobile servicing per user constraint', () => {
  const courseTitles = DEFAULT_PORTFOLIO_DATA.courses
    .map((c) => `${c.title.en} ${c.title.bn}`.toLowerCase())
    .join(' ');
  assert.equal(courseTitles.includes('driving'), false);
  assert.equal(courseTitles.includes('servicing'), false);
  assert.equal(courseTitles.includes('ড্রাইভিং'), false);
  assert.ok(courseTitles.includes('digital marketing'));
  assert.ok(courseTitles.includes('freelancing'));
  assert.ok(courseTitles.includes('photography'));
});

test('generateInstantSupportReply returns accurate bilingual answers with actions', () => {
  const hireReply = generateInstantSupportReply(
    'We want to hire Ibrahim for an office admin role',
    'en',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(hireReply.text.includes('National Polytechnic College'));
  assert.ok(hireReply.actions.some((a) => a.type === 'cv'));

  const bnContactReply = generateInstantSupportReply(
    'হোয়াটসঅ্যাপ ও যোগাযোগ নম্বর দিন',
    'bn',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(bnContactReply.text.includes('+8809611525249'));
  assert.ok(bnContactReply.actions.some((a) => a.type === 'whatsapp'));
});

test('verifyOwnerPasscode validates owner studio access', () => {
  assert.equal(verifyOwnerPasscode('ibrahim2007'), true);
  assert.equal(verifyOwnerPasscode('wrongpass'), false);
});

test('normalizeExternalUrl ensures valid https protocol for social links', () => {
  assert.equal(
    normalizeExternalUrl('www.linkedin.com/in/mohammad-ibrahim-payel'),
    'https://www.linkedin.com/in/mohammad-ibrahim-payel'
  );
  assert.equal(
    normalizeExternalUrl('https://www.linkedin.com/in/mohammad-ibrahim-payel'),
    'https://www.linkedin.com/in/mohammad-ibrahim-payel'
  );
  assert.equal(
    normalizeExternalUrl('http://www.facebook.com/mohammadibrahimpayel1'),
    'http://www.facebook.com/mohammadibrahimpayel1'
  );
});

test('isValidPdfBytes detects %PDF magic header and rejects HTML/corrupt payloads', () => {
  assert.equal(isValidPdfBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), true);
  assert.equal(isValidPdfBytes(new TextEncoder().encode('<!doctype html>')), false);
  assert.equal(isValidPdfBytes(new Uint8Array([])), false);
});

test('buildChatHistoryPayload excludes welcome/errors and maps roles cleanly', () => {
  const history = buildChatHistoryPayload([
    { id: 'welcome', sender: 'desk', text: 'Welcome!' },
    { id: 'u1', sender: 'user', text: 'Tell me about RNI Graphics' },
    { id: 'd1', sender: 'desk', text: 'Ibrahim founded RNI Graphics.' },
    { id: 'err1', sender: 'desk', text: 'Network error', isError: true },
  ]);
  assert.deepEqual(history, [
    { role: 'user', text: 'Tell me about RNI Graphics' },
    { role: 'model', text: 'Ibrahim founded RNI Graphics.' },
  ]);
});

test('extractSupportActions derives CV, WhatsApp, and Schedule actions from chat content', () => {
  const actions = extractSupportActions(
    'Tell me about him',
    'You can download his CV or schedule an interview on WhatsApp +8801752736311.',
    'en',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(actions.some((a) => a.type === 'whatsapp'));
  assert.ok(actions.some((a) => a.type === 'cv' || a.type === 'scroll'));
  assert.ok(actions.length <= 3);
});

test('parseChatBlocks parses bold text and bullet lists safely', () => {
  const blocks = parseChatBlocks(
    'Hello **Md. Ibrahim**\n- Graphic Design\n- **Video** Editing'
  );
  assert.equal(blocks.length, 2);
  assert.equal(blocks[0].type, 'paragraph');
  assert.equal(blocks[0].segments?.[1].text, 'Md. Ibrahim');
  assert.equal(blocks[0].segments?.[1].bold, true);
  assert.equal(blocks[1].type, 'list');
  assert.equal(blocks[1].items?.length, 2);
  assert.equal(blocks[1].items?.[1][0].bold, true);
});

test('filterFaqItems filters by category and returns all on all', () => {
  const allFaqs = filterFaqItems(DEFAULT_PORTFOLIO_DATA.faqs, 'all');
  assert.equal(allFaqs.length, DEFAULT_PORTFOLIO_DATA.faqs.length);

  const itFaqs = filterFaqItems(DEFAULT_PORTFOLIO_DATA.faqs, 'it-web');
  assert.ok(itFaqs.length >= 1);
  assert.ok(itFaqs.every((f) => f.category === 'it-web'));
});

test('validateReviewForm rejects short/empty input and accepts valid review', () => {
  const invalid = validateReviewForm(
    {
      authorName: '',
      organization: '',
      serviceTag: 'Design',
      rating: 5,
      quote: 'Good',
    },
    'en'
  );
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.authorName);
  assert.ok(invalid.errors.organization);
  assert.ok(invalid.errors.quote);

  const valid = validateReviewForm(
    {
      authorName: 'Arifur Rahman',
      organization: 'Chattogram Mart',
      serviceTag: 'E-Commerce Moderation',
      rating: 5,
      quote: 'Consistent daily inbox support and clear sales reporting.',
    },
    'en'
  );
  assert.equal(valid.valid, true);
  assert.equal(computeInitials('Arifur Rahman'), 'AR');
});

test('mergePortfolioDataWithDefaults restores missing reviews/faqs from legacy overrides', () => {
  const legacyPartial = {
    profile: DEFAULT_PORTFOLIO_DATA.profile,
  };
  const merged = mergePortfolioDataWithDefaults(legacyPartial);
  assert.ok(merged.reviews.length >= 4);
  assert.ok(merged.faqs.length >= 5);
});

test('DEFAULT_PORTFOLIO_DATA.gallery contains strictly the 6 user photos and removes legacy stock items on upgrade', () => {
  const urls = DEFAULT_PORTFOLIO_DATA.gallery.map((g) => g.imageUrl);
  assert.equal(DEFAULT_PORTFOLIO_DATA.gallery.length, 6);
  assert.equal(new Set(urls).size, 6);
  assert.ok(urls.some((u) => u.includes('db350209.jpeg')));
  assert.ok(urls.some((u) => u.includes('925648e3.jpeg')));
  assert.ok(urls.some((u) => u.includes('f223d853.jpeg')));
  assert.ok(urls.some((u) => u.includes('9d7d3352.jpeg')));
  assert.ok(urls.some((u) => u.includes('3fd4dc21.jpeg')));
  assert.ok(urls.some((u) => u.includes('521926d7.jpeg')));
  assert.equal(urls.some((u) => u.includes('/src/assets/images/')), false);

  const legacyGalleryV2 = {
    galleryVersion: 2,
    gallery: [
      {
        id: 'gal-workstation',
        category: 'setup' as const,
        imageUrl: '/src/assets/images/setup_desk_workstation_1795870871685.jpg',
        title: { en: 'Old Workstation', bn: 'পুরনো' },
        subtitle: { en: 'Old', bn: 'পুরনো' },
        description: { en: 'Old desc', bn: 'পুরনো বিবরণ' },
        dateLabel: { en: '2026', bn: '২০২৬' },
        aspect: 'wide' as const,
      },
      {
        id: 'gal-custom-1',
        category: 'setup' as const,
        imageUrl: '/custom.jpg',
        title: { en: 'Custom Shot', bn: 'কাস্টম' },
        subtitle: { en: 'Custom', bn: 'কাস্টম' },
        description: { en: 'Custom desc', bn: 'কাস্টম বিবরণ' },
        dateLabel: { en: '2026', bn: '২০২৬' },
        aspect: 'standard' as const,
      },
    ],
  };

  const upgraded = mergePortfolioDataWithDefaults(legacyGalleryV2);
  assert.equal(upgraded.galleryVersion, 4);
  assert.equal(upgraded.gallery.some((g) => g.id === 'gal-workstation'), false);
  assert.ok(upgraded.gallery.some((g) => g.id === 'gal-award-ceremony'));
  assert.ok(upgraded.gallery.some((g) => g.id === 'gal-custom-1'));
  assert.ok(upgraded.videoReel?.videoUrl.endsWith('.mp4'));
  assert.equal(upgraded.videoReel?.chapters.length, 6);
});

test('buildPrintableCvHtml outputs complete bilingual printable CV with brand emblem and escapes HTML', () => {
  const htmlEn = buildPrintableCvHtml(DEFAULT_PORTFOLIO_DATA, 'en');
  assert.ok(htmlEn.includes('<!doctype html>'));
  assert.ok(htmlEn.includes('Md. Ibrahim'));
  assert.ok(htmlEn.includes('RNI Graphics Agency'));
  assert.ok(htmlEn.includes('<svg class="mark"'));

  const xssData = {
    ...DEFAULT_PORTFOLIO_DATA,
    profile: {
      ...DEFAULT_PORTFOLIO_DATA.profile,
      name: { en: '<script>alert(1)</script>', bn: 'মোঃ ইব্রাহিম' },
    },
  };
  const escaped = buildPrintableCvHtml(xssData, 'en');
  assert.equal(escaped.includes('<script>alert(1)</script>'), false);
  assert.ok(escaped.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
});

test('enhanced chat concierge handles pricing, turnaround, showreel, and builds WhatsApp summary', () => {
  const pricing = generateInstantSupportReply('What is your monthly pricing rate?', 'en', DEFAULT_PORTFOLIO_DATA);
  assert.ok(pricing.text.includes('Rates and compensation'));
  assert.ok(pricing.actions.some((a) => a.type === 'whatsapp'));

  const turnaroundBn = generateInstantSupportReply('কতদিনে ডেলিভারি ও চট্টগ্রাম অফিসে কাজ করেন?', 'bn', DEFAULT_PORTFOLIO_DATA);
  assert.ok(turnaroundBn.text.includes('২৪ ঘণ্টা'));
  assert.ok(turnaroundBn.actions.some((a) => a.type === 'tel'));

  const transcript = buildChatTranscriptSummary(
    [
      { id: 'welcome', sender: 'desk', text: 'Welcome' },
      { id: 'u1', sender: 'user', text: 'Need a landing page' },
      { id: 'u2', sender: 'user', text: 'What is the timeline?' },
    ],
    'en'
  );
  assert.ok(transcript.includes('- Need a landing page'));
  assert.ok(transcript.includes('- What is the timeline?'));
});

test('detectConversationLanguage detects Bangla Unicode, Banglish, and English regardless of UI toggle', () => {
  assert.equal(detectConversationLanguage('কেমন আছেন? সিভি দেখতে চাই', 'en'), 'bn');
  assert.equal(detectConversationLanguage('kemon achen vai, amar cv lagbe', 'en'), 'bn');
  assert.equal(detectConversationLanguage('Tell me about your IT research since 2016', 'bn'), 'en');
  assert.equal(detectConversationLanguage('2016', 'bn'), 'bn');
});

test('parseJsonResponseSafe rejects HTML <!doctype ...> payloads safely without throwing Unexpected token errors', async () => {
  const htmlResponse = new Response('<!doctype html><html><body>SPA</body></html>', {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
  const parsedHtml = await parseJsonResponseSafe(htmlResponse);
  assert.equal(parsedHtml, null);

  const validJsonResponse = new Response(JSON.stringify({ ok: true, geminiConfigured: false }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
  const parsedJson = await parseJsonResponseSafe<{ ok: boolean }>(validJsonResponse);
  assert.deepEqual(parsedJson, { ok: true, geminiConfigured: false });
});

test('generateInstantSupportReply covers 2016 IT/ICT research journey and CV view/download options in both languages', () => {
  const researchEn = generateInstantSupportReply('Tell me about his IT research since 2016', 'bn', DEFAULT_PORTFOLIO_DATA);
  assert.ok(researchEn.text.includes('2016'));
  assert.ok(researchEn.text.includes('RNI Graphics'));
  assert.ok(researchEn.actions.some((a) => a.type === 'view-cv'));

  const researchBn = generateInstantSupportReply('২০১৬ থেকে আইটি গবেষণা ও অভিজ্ঞতা সম্পর্কে বলুন', 'en', DEFAULT_PORTFOLIO_DATA);
  assert.ok(researchBn.text.includes('২০১৬'));
  assert.ok(researchBn.actions.some((a) => a.type === 'view-cv'));

  const cvBn = generateInstantSupportReply('সিভি দেখতে চাই', 'en', DEFAULT_PORTFOLIO_DATA);
  assert.ok(cvBn.actions.some((a) => a.type === 'view-cv'));
  assert.ok(cvBn.actions.some((a) => a.type === 'cv'));
});

test('detectConversationLanguage accurately detects casual Banglish questions and routes them to Bangla', () => {
  assert.equal(detectConversationLanguage('vai apni ki kaj koren?', 'en'), 'bn');
  assert.equal(detectConversationLanguage('website banate koto taka ar kotodin lagbe?', 'en'), 'bn');
  assert.equal(detectConversationLanguage('apnar boyos koto r basha kothay?', 'en'), 'bn');
  assert.equal(detectConversationLanguage('porashona kothay koren?', 'en'), 'bn');
});

test('generateInstantSupportReply handles multi-intent Banglish queries and personal/urgent inquiries naturally', () => {
  const multiBn = generateInstantSupportReply(
    'vai ki kaj koren? website banate koto taka ar kotodin lagbe?',
    'en',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(multiBn.text.includes('ওয়েবসাইট'));
  assert.ok(multiBn.text.includes('বাজেট'));
  assert.ok(multiBn.text.includes('২–৪ দিন'));
  assert.ok(multiBn.actions.some((a) => a.type === 'whatsapp'));

  const bioUrgentBn = generateInstantSupportReply(
    'apnar boyos koto r basha kothay? urgent kaj ache',
    'en',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(bioUrgentBn.text.includes('২৪ এপ্রিল ২০০৭'));
  assert.ok(bioUrgentBn.text.includes('হালিশহর'));
  assert.ok(bioUrgentBn.text.includes('+8809611525249'));
  assert.ok(bioUrgentBn.actions.some((a) => a.type === 'tel'));

  const setupCount = filterGalleryItems(DEFAULT_PORTFOLIO_DATA.gallery, 'setup').length;
  const designCount = filterGalleryItems(DEFAULT_PORTFOLIO_DATA.gallery, 'design').length;
  const mediaCount = filterGalleryItems(DEFAULT_PORTFOLIO_DATA.gallery, 'media').length;
  assert.equal(setupCount + designCount + mediaCount, DEFAULT_PORTFOLIO_DATA.gallery.length);
});

test('getContactEmails returns both verified Gmail addresses across chat, merge, and CV HTML', () => {
  const emails = getContactEmails(DEFAULT_PORTFOLIO_DATA.contact);
  assert.deepEqual(emails, [
    'mohammadibrahimbd23@gmail.com',
    'rnigraphicsbd@gmail.com',
  ]);

  const contactReply = generateInstantSupportReply(
    'ইমেইল ও যোগাযোগ নম্বর দিন',
    'bn',
    DEFAULT_PORTFOLIO_DATA
  );
  assert.ok(contactReply.text.includes('mohammadibrahimbd23@gmail.com'));
  assert.ok(contactReply.text.includes('rnigraphicsbd@gmail.com'));

  const cvHtml = buildPrintableCvHtml(DEFAULT_PORTFOLIO_DATA, 'en');
  assert.ok(cvHtml.includes('rnigraphicsbd@gmail.com'));
});

