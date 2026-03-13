/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Upload, 
  Search, 
  Image as ImageIcon, 
  Layers, 
  Maximize2, 
  RefreshCw, 
  ChevronRight,
  Download,
  X,
  Loader2,
  ExternalLink,
  Trash2,
  Wand2,
  Edit3,
  AlertCircle
} from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import { researchIdea, generateDesign, DesignResult, SearchInsight, analyzeStyleFromImages, extractStylePrompt } from './services/designService';

declare global {
  interface Window {
    aistudio?: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

const ASPECT_RATIOS = ["1:1", "3:4", "4:3", "9:16", "16:9"];
const QUANTITIES = [1, 2, 4];

const TRANSLATIONS = {
  en: {
    studioLabel: "AI-Powered Studio",
    title: "Visionary",
    titleAccent: "Designer",
    ideaLabel: "Creative Idea",
    ideaPlaceholder: "Enter your creative idea or thought...",
    styleLabel: "Style Direction",
    referenceLabel: "Reference Images",
    uploadHint: "Drop images or click to upload",
    aspectRatio: "Aspect Ratio",
    quantity: "Quantity",
    variations: "Variations",
    generateBtn: "Generate Vision",
    researching: "Analyzing Idea...",
    generating: "Generating Design...",
    emptyTitle: "Your Studio is Empty",
    emptyDesc: "Enter an idea and upload reference images to start generating high-end brand designs.",
    download: "Download",
    webInsights: "Master Insights",
    searchReferences: "Design References",
    deepSearch: "Deep Search & Learn",
    deepSearchNote: "Deep Search uses advanced models that require a paid Google Cloud API key.",
    billingLink: "Learn more about billing.",
    inspirationLibrary: "Inspiration Library",
    openInSite: "Open In-Site",
    closeViewer: "Close Viewer",
    visitSite: "Visit Website",
    masterWorkspace: "Master Workspace",
    masterConnectDesc: "To ensure full functionality and security of professional platforms, we connect you via a dedicated Master Workspace window.",
    launchMaster: "Launch Master Workspace",
    styles: {
      modern: "Modern Minimal",
      '3d': "3D Hyper-Realistic",
      brutalist: "Creative Brutalist",
      futuristic: "Futuristic Neon",
      organic: "Warm Organic",
      glassmorphism: "Glassmorphism",
      bento: "Bento Grid",
      claymorphism: "Claymorphism",
      gradient: "Gradient Mesh",
      neobrutalism: "Neo-Brutalism",
      maximalist: "Maximalist",
      bauhaus: "Bauhaus",
      minimalist: "Minimalist",
      rams: "Dieter Rams (Functionalist)",
      hadid: "Zaha Hadid (Fluidity)",
      hara: "Kenya Hara (Emptiness)",
      sagmeister: "Stefan Sagmeister (Provocative)",
      carson: "David Carson (Grunge)",
      vignelli: "Massimo Vignelli (Grid)",
      memphis: "Memphis Group (80s)",
      artdeco: "Art Deco (Luxury)",
      cyberpunk: "Cyberpunk (High-Tech)",
      wabisabi: "Wabi-sabi (Imperfect)"
    },
    smartMatch: "Smart Match",
    matching: "Analyzing Style...",
    regenerate: "Regenerate",
    delete: "Delete",
    showMore: "Show More Styles",
    showLess: "Show Less",
    customStyle: "Custom Style",
    preview: "Preview",
    editPrompt: "Edit Prompt",
    freeMode: "Free High-Speed Mode",
    quotaExceeded: "API Quota Exceeded",
    quotaExceededDesc: "The shared free quota has been exhausted. Please try again later or switch to your own paid API key in settings to continue.",
    retry: "Retry",
    alternativeGenerators: "Alternative Free Generators",
    tryAlternatives: "Try these free alternatives while you wait:",
    librarySearchPlaceholder: "Search inspiration keywords...",
    searchAll: "Search All",
    searchOn: "Search on"
  },
  zh: {
    studioLabel: "AI 驱动工作室",
    title: "幻视",
    titleAccent: "设计师",
    ideaLabel: "创意想法",
    ideaPlaceholder: "输入您的创意想法或构思...",
    styleLabel: "风格方向",
    referenceLabel: "参考图",
    uploadHint: "拖放图片或点击上传",
    aspectRatio: "纵横比",
    quantity: "数量",
    variations: "种变化",
    generateBtn: "生成视觉",
    researching: "正在分析想法...",
    generating: "正在生成设计...",
    emptyTitle: "您的工作室是空的",
    emptyDesc: "输入想法并上传参考图，开始生成高端品牌设计。",
    download: "下载",
    webInsights: "大师深度解析",
    searchReferences: "设计参考来源",
    searchAll: "一键全网搜",
    searchOn: "搜索",
    librarySearchPlaceholder: "输入灵感关键词...",
    alternativeGenerators: "备选免费生成器",
    tryAlternatives: "在等待时，您可以尝试以下免费替代方案：",
    inspirationLibrary: "灵感库",
    openInSite: "站内打开",
    closeViewer: "关闭预览",
    visitSite: "访问网站",
    masterWorkspace: "大师工作空间",
    masterConnectDesc: "为确保专业平台的完整功能与安全性，我们将通过专用的大师工作空间窗口为您连接。",
    launchMaster: "启动大师工作空间",
    styles: {
      modern: "现代极简",
      '3d': "3D 超写实",
      brutalist: "创意粗犷",
      futuristic: "未来霓虹",
      organic: "温暖有机",
      glassmorphism: "玻璃拟态",
      bento: "便当盒布局",
      claymorphism: "粘土拟态",
      gradient: "渐变网格",
      neobrutalism: "新粗犷主义",
      maximalist: "极繁主义",
      bauhaus: "包豪斯风格",
      minimalist: "极简主义",
      rams: "迪特·拉姆斯 (功能主义)",
      hadid: "扎哈·哈迪德 (流体建筑)",
      hara: "原研哉 (无中生有)",
      sagmeister: "施德明 (情感挑衅)",
      carson: "大卫·卡森 (垃圾摇滚)",
      vignelli: "维涅里 (网格主义)",
      memphis: "孟菲斯 (80年代)",
      artdeco: "装饰艺术 (奢华)",
      cyberpunk: "赛博朋克 (高科技)",
      wabisabi: "侘寂 (残缺美)"
    },
    smartMatch: "智能匹配",
    matching: "正在分析风格...",
    regenerate: "重新生成",
    delete: "删除",
    showMore: "更多风格",
    showLess: "收起",
    customStyle: "自定义风格",
    preview: "预览",
    editPrompt: "修改提示词",
    quotaExceeded: "API 配额已耗尽",
    quotaExceededDesc: "免费额度已用完。请稍后再试，或在设置中切换到您的付费 API 密钥以继续使用。",
    retry: "重试"
  }
} as const;

const STYLES = [
  { id: 'modern', nameKey: 'modern', prompt: 'Apple-style minimal brand aesthetic, clean lines, vast whitespace' },
  { id: '3d', nameKey: '3d', prompt: 'Hyper-realistic 3D render, Octane render, cinematic lighting, depth of field' },
  { id: 'brutalist', nameKey: 'brutalist', prompt: 'Bold brutalist design, high contrast, experimental typography, Swiss style' },
  { id: 'futuristic', nameKey: 'futuristic', prompt: 'Cyberpunk futuristic aesthetic, neon accents, dark glassmorphism' },
  { id: 'organic', nameKey: 'organic', prompt: 'Soft organic shapes, earthy tones, premium boutique feel, serif typography' },
  { id: 'glassmorphism', nameKey: 'glassmorphism', prompt: 'Frosted glass effect, vibrant background blur, semi-transparent layers, soft shadows' },
  { id: 'bento', nameKey: 'bento', prompt: 'Bento grid layout, organized rectangular modules, clean UI/UX aesthetic, rounded corners' },
  { id: 'claymorphism', nameKey: 'claymorphism', prompt: 'Claymorphism style, soft 3D inflated shapes, pastel colors, inner shadows, playful aesthetic' },
  { id: 'gradient', nameKey: 'gradient', prompt: 'Vibrant gradient mesh, fluid color transitions, abstract organic flows, modern tech aesthetic' },
  { id: 'neobrutalism', nameKey: 'neobrutalism', prompt: 'Neo-brutalism, bold black outlines, vibrant flat colors, high contrast, quirky typography' },
  { id: 'maximalist', nameKey: 'maximalist', prompt: 'Creative maximalism, rich textures, layered elements, vibrant color explosions, complex patterns' },
  { id: 'bauhaus', nameKey: 'bauhaus', prompt: 'Bauhaus aesthetic, geometric simplicity, primary colors, functional form, balanced composition' },
  { id: 'minimalist', nameKey: 'minimalist', prompt: 'Extreme minimalism, monochromatic palette, essential forms, profound simplicity' },
  { id: 'rams', nameKey: 'rams', prompt: 'Dieter Rams functionalist aesthetic, "less but better", honest design, neutral colors, precise geometry' },
  { id: 'hadid', nameKey: 'hadid', prompt: 'Zaha Hadid architectural fluidity, deconstructivism, dynamic curves, futuristic structural forms' },
  { id: 'hara', nameKey: 'hara', prompt: 'Kenya Hara Muji aesthetic, emptiness, profound simplicity, tactile textures, vast white space' },
  { id: 'sagmeister', nameKey: 'sagmeister', prompt: 'Stefan Sagmeister provocative style, emotional design, hand-crafted elements, conceptual depth' },
  { id: 'carson', nameKey: 'carson', prompt: 'David Carson grunge typography, rule-breaking layout, expressive textures, experimental legibility' },
  { id: 'vignelli', nameKey: 'vignelli', prompt: 'Massimo Vignelli grid-based modernism, Helvetica, clarity, structural hierarchy, timeless elegance' },
  { id: 'memphis', nameKey: 'memphis', prompt: 'Memphis Group postmodernism, vibrant clashing colors, geometric patterns, 80s playful aesthetic' },
  { id: 'artdeco', nameKey: 'artdeco', prompt: 'Art Deco luxury, geometric patterns, gold and black accents, 1920s glamour, streamlined forms' },
  { id: 'cyberpunk', nameKey: 'cyberpunk', prompt: 'Cyberpunk aesthetic, neon lights, high-tech low-life, glitch effects, dark urban atmosphere' },
  { id: 'wabisabi', nameKey: 'wabisabi', prompt: 'Wabi-sabi aesthetic, natural imperfection, aged textures, organic materials, quiet simplicity' }
];

const INSPIRATION_SITES = [
  { 
    category: 'Global Comprehensive', 
    categoryZh: '全球综合灵感',
    sites: [
      { name: 'Pinterest', url: 'https://www.pinterest.com', searchUrl: 'https://www.pinterest.com/search/pins/?q=', icon: 'https://www.google.com/s2/favicons?domain=pinterest.com&sz=128' },
      { name: 'Behance', url: 'https://www.behance.net', searchUrl: 'https://www.behance.net/search/projects?search=', icon: 'https://www.google.com/s2/favicons?domain=behance.net&sz=128' },
      { name: 'Dribbble', url: 'https://dribbble.com', searchUrl: 'https://dribbble.com/search/', icon: 'https://www.google.com/s2/favicons?domain=dribbble.com&sz=128' },
      { name: 'Designspiration', url: 'https://www.designspiration.com', searchUrl: 'https://www.designspiration.com/search/saves/?q=', icon: 'https://www.google.com/s2/favicons?domain=designspiration.com&sz=128' },
      { name: 'Instagram', url: 'https://www.instagram.com', icon: 'https://www.google.com/s2/favicons?domain=instagram.com&sz=128' },
      { name: 'Tumblr', url: 'https://www.tumblr.com', searchUrl: 'https://www.tumblr.com/search/', icon: 'https://www.google.com/s2/favicons?domain=tumblr.com&sz=128' },
      { name: 'Savee', url: 'https://savee.it', icon: 'https://www.google.com/s2/favicons?domain=savee.it&sz=128' },
      { name: 'Are.na', url: 'https://www.are.na', searchUrl: 'https://www.are.na/search/', icon: 'https://www.google.com/s2/favicons?domain=are.na&sz=128' },
      { name: 'Muzli', url: 'https://muz.li', icon: 'https://www.google.com/s2/favicons?domain=muz.li&sz=128' },
      { name: 'Abduzeedo', url: 'https://abduzeedo.com', icon: 'https://www.google.com/s2/favicons?domain=abduzeedo.com&sz=128' },
    ]
  },
  {
    category: 'Chinese Professional',
    categoryZh: '国内专业平台',
    sites: [
      { name: '小红书 (Xiaohongshu)', url: 'https://www.xiaohongshu.com', icon: 'https://www.google.com/s2/favicons?domain=xiaohongshu.com&sz=128' },
      { name: '站酷 (Zcool)', url: 'https://www.zcool.com.cn', searchUrl: 'https://www.zcool.com.cn/search/content?word=', icon: 'https://www.google.com/s2/favicons?domain=zcool.com.cn&sz=128' },
      { name: '花瓣网 (Huaban)', url: 'https://huaban.com', searchUrl: 'https://huaban.com/search/?q=', icon: 'https://www.google.com/s2/favicons?domain=huaban.com&sz=128' },
      { name: '致设计 (Zhisheji)', url: 'https://www.zhisheji.com', searchUrl: 'https://www.zhisheji.com/search/content?word=', icon: 'https://www.google.com/s2/favicons?domain=zhisheji.com&sz=128' },
      { name: '大作网 (Dazuo)', url: 'https://www.dazuo.com', searchUrl: 'https://www.dazuo.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=dazuo.com&sz=128' },
      { name: 'UI中国 (UI China)', url: 'https://www.ui.cn', searchUrl: 'https://www.ui.cn/search/content?word=', icon: 'https://www.google.com/s2/favicons?domain=ui.cn&sz=128' },
      { name: '68Design', url: 'https://www.68design.net', icon: 'https://www.google.com/s2/favicons?domain=68design.net&sz=128' },
      { name: '古田路9号', url: 'https://www.gutiandulu.com', icon: 'https://www.google.com/s2/favicons?domain=gutiandulu.com&sz=128' },
      { name: 'Arting365', url: 'http://www.arting365.com', icon: 'https://www.google.com/s2/favicons?domain=arting365.com&sz=128' },
      { name: 'Billwang', url: 'http://www.billwang.net', icon: 'https://www.google.com/s2/favicons?domain=billwang.net&sz=128' },
      { name: '爱范儿 (ifanr)', url: 'https://www.ifanr.com', icon: 'https://www.google.com/s2/favicons?domain=ifanr.com&sz=128' },
      { name: 'Topys', url: 'https://www.topys.cn', icon: 'https://www.google.com/s2/favicons?domain=topys.cn&sz=128' },
    ]
  },
  {
    category: 'UI/UX & Product',
    categoryZh: 'UI/UX 与产品',
    sites: [
      { name: 'Awwwards', url: 'https://www.awwwards.com', searchUrl: 'https://www.awwwards.com/search-websites/?text=', icon: 'https://www.google.com/s2/favicons?domain=awwwards.com&sz=128' },
      { name: 'SiteInspire', url: 'https://www.siteinspire.com', searchUrl: 'https://www.siteinspire.com/websites?q=', icon: 'https://www.google.com/s2/favicons?domain=siteinspire.com&sz=128' },
      { name: 'Mobbin', url: 'https://mobbin.com', searchUrl: 'https://mobbin.com/browse/ios/apps?q=', icon: 'https://www.google.com/s2/favicons?domain=mobbin.com&sz=128' },
      { name: 'Lapa Ninja', url: 'https://www.lapa.ninja', searchUrl: 'https://www.lapa.ninja/search/', icon: 'https://www.google.com/s2/favicons?domain=lapa.ninja&sz=128' },
      { name: 'Land-book', url: 'https://land-book.com', searchUrl: 'https://land-book.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=land-book.com&sz=128' },
      { name: 'SaaSFrame', url: 'https://www.saasframe.io', searchUrl: 'https://www.saasframe.io/search?q=', icon: 'https://www.google.com/s2/favicons?domain=saasframe.io&sz=128' },
      { name: 'Pttrns', url: 'https://pttrns.com', icon: 'https://www.google.com/s2/favicons?domain=pttrns.com&sz=128' },
      { name: 'CollectUI', url: 'https://collectui.com', icon: 'https://www.google.com/s2/favicons?domain=collectui.com&sz=128' },
      { name: 'Screenlane', url: 'https://screenlane.com', searchUrl: 'https://screenlane.com/search/?q=', icon: 'https://www.google.com/s2/favicons?domain=screenlane.com&sz=128' },
      { name: 'Nicely Done', url: 'https://nicelydone.club', searchUrl: 'https://nicelydone.club/search?q=', icon: 'https://www.google.com/s2/favicons?domain=nicelydone.club&sz=128' },
      { name: 'Webdesign-Inspiration', url: 'https://www.webdesign-inspiration.com', icon: 'https://www.google.com/s2/favicons?domain=webdesign-inspiration.com&sz=128' },
      { name: 'Best Website Gallery', url: 'https://bestwebsite.gallery', icon: 'https://www.google.com/s2/favicons?domain=bestwebsite.gallery&sz=128' },
    ]
  },
  {
    category: 'Stock & Photography',
    categoryZh: '素材与摄影',
    sites: [
      { name: '视觉中国 (VCG)', url: 'https://www.vcg.com', icon: 'https://www.google.com/s2/favicons?domain=vcg.com&sz=128' },
      { name: 'Unsplash', url: 'https://unsplash.com', searchUrl: 'https://unsplash.com/s/photos/', icon: 'https://www.google.com/s2/favicons?domain=unsplash.com&sz=128' },
      { name: 'Pexels', url: 'https://www.pexels.com', searchUrl: 'https://www.pexels.com/search/', icon: 'https://www.google.com/s2/favicons?domain=pexels.com&sz=128' },
      { name: 'Pixabay', url: 'https://pixabay.com', searchUrl: 'https://pixabay.com/images/search/', icon: 'https://www.google.com/s2/favicons?domain=pixabay.com&sz=128' },
      { name: 'Adobe Stock', url: 'https://stock.adobe.com', searchUrl: 'https://stock.adobe.com/search?k=', icon: 'https://www.google.com/s2/favicons?domain=stock.adobe.com&sz=128' },
      { name: 'Shutterstock', url: 'https://www.shutterstock.com', searchUrl: 'https://www.shutterstock.com/search/', icon: 'https://www.google.com/s2/favicons?domain=shutterstock.com&sz=128' },
      { name: 'Getty Images', url: 'https://www.gettyimages.com', searchUrl: 'https://www.gettyimages.com/search/2/image?phrase=', icon: 'https://www.google.com/s2/favicons?domain=gettyimages.com&sz=128' },
      { name: '500px', url: 'https://500px.com', searchUrl: 'https://500px.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=500px.com&sz=128' },
      { name: 'Flickr', url: 'https://www.flickr.com', searchUrl: 'https://www.flickr.com/search/?text=', icon: 'https://www.google.com/s2/favicons?domain=flickr.com&sz=128' },
      { name: 'Stocksy', url: 'https://www.stocksy.com', icon: 'https://www.google.com/s2/favicons?domain=stocksy.com&sz=128' },
      { name: 'Gratisography', url: 'https://gratisography.com', icon: 'https://www.google.com/s2/favicons?domain=gratisography.com&sz=128' },
      { name: 'Burst', url: 'https://burst.shopify.com', icon: 'https://www.google.com/s2/favicons?domain=burst.shopify.com&sz=128' },
    ]
  },
  {
    category: '3D & Art & Animation',
    categoryZh: '3D、艺术与动画',
    sites: [
      { name: 'ArtStation', url: 'https://www.artstation.com', searchUrl: 'https://www.artstation.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=artstation.com&sz=128' },
      { name: 'Sketchfab', url: 'https://sketchfab.com', searchUrl: 'https://sketchfab.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=sketchfab.com&sz=128' },
      { name: 'CGSociety', url: 'https://cgsociety.org', icon: 'https://www.google.com/s2/favicons?domain=cgsociety.org&sz=128' },
      { name: 'Poly Haven', url: 'https://polyhaven.com', icon: 'https://www.google.com/s2/favicons?domain=polyhaven.com&sz=128' },
      { name: '3D溜溜网', url: 'https://www.3d66.com', icon: 'https://www.google.com/s2/favicons?domain=3d66.com&sz=128' },
      { name: 'Zcool HelloRF', url: 'https://hellorf.com', icon: 'https://www.google.com/s2/favicons?domain=hellorf.com&sz=128' },
      { name: 'It’s Nice That', url: 'https://www.itsnicethat.com', icon: 'https://www.google.com/s2/favicons?domain=itsnicethat.com&sz=128' },
      { name: 'Juxtapoz', url: 'https://www.juxtapoz.com', icon: 'https://www.google.com/s2/favicons?domain=juxtapoz.com&sz=128' },
      { name: 'Hi-Fructose', url: 'https://hifructose.com', icon: 'https://www.google.com/s2/favicons?domain=hifructose.com&sz=128' },
      { name: 'Vimeo (Creative)', url: 'https://vimeo.com/watch', icon: 'https://www.google.com/s2/favicons?domain=vimeo.com&sz=128' },
      { name: 'Motionographer', url: 'https://motionographer.com', icon: 'https://www.google.com/s2/favicons?domain=motionographer.com&sz=128' },
    ]
  },
  {
    category: 'Typography & Color',
    categoryZh: '字体与色彩',
    sites: [
      { name: 'Adobe Color', url: 'https://color.adobe.com', icon: 'https://www.google.com/s2/favicons?domain=color.adobe.com&sz=128' },
      { name: 'Google Fonts', url: 'https://fonts.google.com', searchUrl: 'https://fonts.google.com/?query=', icon: 'https://www.google.com/s2/favicons?domain=fonts.google.com&sz=128' },
      { name: 'Typewolf', url: 'https://www.typewolf.com', searchUrl: 'https://www.typewolf.com/?s=', icon: 'https://www.google.com/s2/favicons?domain=typewolf.com&sz=128' },
      { name: 'Fonts in Use', url: 'https://fontsinuse.com', searchUrl: 'https://fontsinuse.com/search?terms=', icon: 'https://www.google.com/s2/favicons?domain=fontsinuse.com&sz=128' },
      { name: 'Coolors', url: 'https://coolors.co', icon: 'https://www.google.com/s2/favicons?domain=coolors.co&sz=128' },
      { name: 'MyFonts', url: 'https://www.myfonts.com', searchUrl: 'https://www.myfonts.com/search/', icon: 'https://www.google.com/s2/favicons?domain=myfonts.com&sz=128' },
      { name: 'FontShop', url: 'https://www.fontshop.com', searchUrl: 'https://www.fontshop.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=fontshop.com&sz=128' },
      { name: 'Nippon Colors', url: 'https://nipponcolors.com', icon: 'https://www.google.com/s2/favicons?domain=nipponcolors.com&sz=128' },
      { name: 'Color Hunt', url: 'https://colorhunt.co', icon: 'https://www.google.com/s2/favicons?domain=colorhunt.co&sz=128' },
      { name: 'Khroma', url: 'http://khroma.co', icon: 'https://www.google.com/s2/favicons?domain=khroma.co&sz=128' },
    ]
  },
  {
    category: 'Architecture & Interior',
    categoryZh: '建筑与室内',
    sites: [
      { name: 'ArchDaily', url: 'https://www.archdaily.com', searchUrl: 'https://www.archdaily.com/search/all?q=', icon: 'https://www.google.com/s2/favicons?domain=archdaily.com&sz=128' },
      { name: 'Dezeen', url: 'https://www.dezeen.com', searchUrl: 'https://www.dezeen.com/search/?s=', icon: 'https://www.google.com/s2/favicons?domain=dezeen.com&sz=128' },
      { name: 'Designboom', url: 'https://www.designboom.com', searchUrl: 'https://www.designboom.com/search-results/?q=', icon: 'https://www.google.com/s2/favicons?domain=designboom.com&sz=128' },
      { name: 'Architectural Digest', url: 'https://www.architecturaldigest.com', searchUrl: 'https://www.architecturaldigest.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=architecturaldigest.com&sz=128' },
      { name: 'Houzz', url: 'https://www.houzz.com', searchUrl: 'https://www.houzz.com/photos/query/', icon: 'https://www.google.com/s2/favicons?domain=houzz.com&sz=128' },
      { name: 'Yellowtrace', url: 'https://www.yellowtrace.com.au', searchUrl: 'https://www.yellowtrace.com.au/?s=', icon: 'https://www.google.com/s2/favicons?domain=yellowtrace.com.au&sz=128' },
      { name: 'Apartment Therapy', url: 'https://www.apartmenttherapy.com', searchUrl: 'https://www.apartmenttherapy.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=apartmenttherapy.com&sz=128' },
      { name: 'Architizer', url: 'https://architizer.com', searchUrl: 'https://architizer.com/projects/q/q:', icon: 'https://www.google.com/s2/favicons?domain=architizer.com&sz=128' },
    ]
  },
  {
    category: 'AI Image Generators',
    categoryZh: 'AI 图像生成器',
    sites: [
      { name: 'Lexica', url: 'https://lexica.art', searchUrl: 'https://lexica.art/?q=', icon: 'https://www.google.com/s2/favicons?domain=lexica.art&sz=128' },
      { name: 'Leonardo.ai', url: 'https://leonardo.ai', icon: 'https://www.google.com/s2/favicons?domain=leonardo.ai&sz=128' },
      { name: 'SeaArt.ai', url: 'https://www.seaart.ai', searchUrl: 'https://www.seaart.ai/search?keyword=', icon: 'https://www.google.com/s2/favicons?domain=seaart.ai&sz=128' },
      { name: 'Ideogram', url: 'https://ideogram.ai', icon: 'https://www.google.com/s2/favicons?domain=ideogram.ai&sz=128' },
      { name: 'Civitai', url: 'https://civitai.com', searchUrl: 'https://civitai.com/search/models?query=', icon: 'https://www.google.com/s2/favicons?domain=civitai.com&sz=128' },
      { name: 'Microsoft Designer', url: 'https://designer.microsoft.com', icon: 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128' },
      { name: 'Arena.ai', url: 'https://arena.ai', icon: 'https://www.google.com/s2/favicons?domain=arena.ai&sz=128' },
      { name: 'GeminiGen', url: 'https://geminigen.ai/app/imagen', icon: 'https://www.google.com/s2/favicons?domain=geminigen.ai&sz=128' },
      { name: 'Krea.ai', url: 'https://www.krea.ai', icon: 'https://www.google.com/s2/favicons?domain=krea.ai&sz=128' },
      { name: 'Playground AI', url: 'https://playgroundai.com', searchUrl: 'https://playgroundai.com/search?q=', icon: 'https://www.google.com/s2/favicons?domain=playgroundai.com&sz=128' },
    ]
  }
];

export default function App() {
  const [lang, setLang] = useState<'en' | 'zh'>('zh');
  const t = TRANSLATIONS[lang];

  const [idea, setIdea] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isResearching, setIsResearching] = useState(false);
  const [isAnalyzingStyle, setIsAnalyzingStyle] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<{title: string, desc: string, type?: 'quota' | 'auth' | 'general'} | null>(null);
  const [results, setResults] = useState<DesignResult[]>([]);
  const [librarySearch, setLibrarySearch] = useState('');
  const [isLibrarySearching, setIsLibrarySearching] = useState(false);
  const [libraryResults, setLibraryResults] = useState<SearchInsight[]>([]);
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [quantity, setQuantity] = useState(1);
  const [selectedStyle, setSelectedStyle] = useState<any>(null);
  const [customStylePrompt, setCustomStylePrompt] = useState('');
  const [showAllStyles, setShowAllStyles] = useState(false);
  const [isStyleExpanded, setIsStyleExpanded] = useState(false);
  const [isAnalysisExpanded, setIsAnalysisExpanded] = useState(false);
  const [isResultsExpanded, setIsResultsExpanded] = useState(false);
  const [isLibraryExpanded, setIsLibraryExpanded] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState('');
  const [insights, setInsights] = useState<SearchInsight[]>([]);
  const [isDeepSearch, setIsDeepSearch] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [activeLibrarySite, setActiveLibrarySite] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkApiKey = async () => {
      if (window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setHasApiKey(hasKey);
      } else {
        // Fallback for local dev if window.aistudio is not present
        setHasApiKey(true);
      }
    };
    checkApiKey();
  }, []);

  const handleSelectKey = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      setHasApiKey(true);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const fileList = Array.from(files);
    fileList.forEach((file: File) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleDesign = async () => {
    if (!idea && images.length === 0) return;

    setIsResearching(true);
    setInsights([]);
    setError(null);
    
    let useDeepSearch = isDeepSearch;
    
    try {
      // Check for API key if using deep search
      if (useDeepSearch && window.aistudio) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          // Automatically fallback to free mode if no key is selected
          useDeepSearch = false;
          setIsDeepSearch(false);
          console.log("No API key found, automatically switching to Free High-Speed Mode.");
        }
      }

      // 1. Research the idea
      const research = await researchIdea(idea || "Modern creative design based on reference images", useDeepSearch);
      setAnalysis(research.analysis);
      setInsights(research.insights);
      setIsAnalysisExpanded(true);
      setIsResearching(false);

      // 2. Generate designs
      await performGeneration(research.analysis, useDeepSearch);
    } catch (err: any) {
      console.error("Design generation failed:", err);
      const errorStr = typeof err === 'string' ? err : (err.message || JSON.stringify(err));
      
      if (errorStr.includes('403') || errorStr.includes('permission')) {
        setError({
          title: lang === 'zh' ? '权限不足' : 'Permission Denied',
          desc: lang === 'zh' ? '深度搜索需要付费 API 密钥。请检查您的密钥或关闭深度搜索。' : 'Deep Search requires a paid API key. Please check your key or disable Deep Search.',
          type: 'auth'
        });
      } else if (errorStr.includes('429') || errorStr.includes('quota') || errorStr.includes('RESOURCE_EXHAUSTED')) {
        setError({
          title: t.quotaExceeded,
          desc: t.quotaExceededDesc,
          type: 'quota'
        });
      } else {
        setError({
          title: lang === 'zh' ? '生成失败' : 'Generation Failed',
          desc: lang === 'zh' ? '发生未知错误，请稍后重试。' : 'An unknown error occurred, please try again later.',
          type: 'general'
        });
      }
    } finally {
      setIsResearching(false);
      setIsGenerating(false);
    }
  };

  const performGeneration = async (researchAnalysis: string, useDeepSearch: boolean = isDeepSearch) => {
    setIsGenerating(true);
    setIsResultsExpanded(true);
    setIsAnalysisExpanded(true);
    const stylePrompt = selectedStyle ? (selectedStyle.id === 'custom' ? customStylePrompt : selectedStyle.prompt) : "Professional high-end design aesthetic";
    
    const prompt = `As a world-class professional design master, create a stunning fusion design based on the following idea: ${idea}. 
    Style Direction: ${stylePrompt}.
    Design Analysis & Master Insights: ${researchAnalysis.substring(0, 1000)}. 
    Deeply integrate and fuse the concepts learned from professional design platforms (Pinterest, Huaban, Behance).
    Maintain the core essence of the uploaded reference images but elevate them with high-end brand aesthetics, professional 3D rendering depth, and modern typography. 
    Create ${quantity} variations.`;

    const newImages = await generateDesign(prompt, images, aspectRatio, useDeepSearch);
    
    const newResults: DesignResult[] = newImages.map(url => ({
      id: Math.random().toString(36).substr(2, 9),
      url,
      prompt: idea,
      style: selectedStyle ? (selectedStyle.id === 'custom' ? t.customStyle : (t.styles as any)[selectedStyle.nameKey]) : t.modern,
      timestamp: Date.now()
    }));

    setResults(prev => [...newResults, ...prev]);
  };

  const handleRegenerate = async (result: DesignResult) => {
    setIsGenerating(true);
    try {
      const stylePrompt = selectedStyle ? (selectedStyle.id === 'custom' ? customStylePrompt : selectedStyle.prompt) : "Professional high-end design aesthetic";
      const prompt = `As a top-tier designer, regenerate a stunning design variation for: ${result.prompt}. 
      Style Direction: ${stylePrompt}.
      Maintain the core essence but provide a fresh perspective.`;

      const newImages = await generateDesign(prompt, images, aspectRatio, isDeepSearch);
      if (newImages.length > 0) {
        const newResult: DesignResult = {
          ...result,
          id: Math.random().toString(36).substr(2, 9),
          url: newImages[0],
          timestamp: Date.now()
        };
        setResults(prev => [newResult, ...prev]);
      }
    } catch (error) {
      console.error("Regeneration failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDelete = (id: string) => {
    setResults(prev => prev.filter(r => r.id !== id));
  };

  const handleEditPrompt = (prompt: string) => {
    setIdea(prompt);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLibrarySearch = async (e?: React.FormEvent, siteContext?: string) => {
    e?.preventDefault();
    if (!librarySearch.trim()) return;
    
    setIsLibrarySearching(true);
    setLibraryResults([]);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const model = ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Search for high-quality design inspiration for "${librarySearch}" across ALL major design platforms including Pinterest, Behance, Dribbble, ArtStation, Zcool, Huaban, and others in our library. 
        ${siteContext ? `Special focus on results related to ${siteContext}.` : ''}
        Provide a comprehensive list of up to 100 results. Each result must include a title, a direct link to the project (uri), and a high-quality preview image URL (imageUri). 
        Ensure the image URLs are direct links that can be rendered in an <img> tag.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                uri: { type: Type.STRING },
                imageUri: { type: Type.STRING },
                source: { type: Type.STRING }
              },
              required: ["title", "uri"]
            }
          }
        }
      });

      const response = await model;
      const results = JSON.parse(response.text || "[]");
      setLibraryResults(results.slice(0, 100));
    } catch (error) {
      console.error("Library search failed:", error);
      // Fallback: Open top sites in new tabs if AI search fails
      const topSites = [
        'https://www.pinterest.com/search/pins/?q=',
        'https://www.behance.net/search/projects?search=',
        'https://huaban.com/search/?q='
      ];
      topSites.forEach(baseUrl => {
        window.open(baseUrl + encodeURIComponent(librarySearch), '_blank');
      });
    } finally {
      setIsLibrarySearching(false);
    }
  };

  const handleSmartMatch = async () => {
    if (images.length === 0) return;
    setIsAnalyzingStyle(true);
    try {
      const extractedPrompt = await extractStylePrompt(images);
      setCustomStylePrompt(extractedPrompt);
      setSelectedStyle({ id: 'custom', nameKey: 'customStyle', prompt: extractedPrompt });
    } catch (error) {
      console.error("Style analysis failed:", error);
    } finally {
      setIsAnalyzingStyle(false);
    }
  };

  const allSites = INSPIRATION_SITES.flatMap(cat => cat.sites);
  const activeSite = allSites.find(s => s.url === activeLibrarySite);

  return (
    <div className="min-h-screen neo-gradient p-6 md:p-12">
      {/* Header */}
      <header className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
        <div>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mb-2"
          >
            <div className="p-2 bg-white/10 rounded-lg">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="text-xs font-mono uppercase tracking-[0.2em] text-white/50">{t.studioLabel}</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-display font-bold tracking-tight"
          >
            {t.title} <span className="text-emerald-400">{t.titleAccent}</span>
          </motion.h1>
        </div>

        <div className="flex gap-4">
          <button 
            onClick={() => setLang(lang === 'en' ? 'zh' : 'en')}
            className="px-4 py-2 glass rounded-full text-xs font-mono hover:bg-white/10 transition-colors"
          >
            {lang === 'en' ? '中文' : 'EN'}
          </button>
          <button 
            onClick={() => setResults([])}
            className="p-3 glass rounded-full hover:bg-white/10 transition-colors"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Panel: Controls */}
        <div className="lg:col-span-4 space-y-6">
          <section className="glass rounded-3xl p-6 space-y-6">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-white/40 mb-3">{t.ideaLabel}</label>
              <textarea 
                value={idea}
                onChange={(e) => setIdea(e.target.value)}
                placeholder={t.ideaPlaceholder}
                className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 h-32 focus:outline-none focus:border-emerald-400/50 transition-colors resize-none text-sm leading-relaxed"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-3">
                <button 
                  onClick={() => setIsStyleExpanded(!isStyleExpanded)}
                  className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/40 hover:text-white/60 transition-colors"
                >
                  <ChevronRight className={`w-3 h-3 transition-transform ${isStyleExpanded ? 'rotate-90' : ''}`} />
                  {t.styleLabel}
                </button>
                <button 
                  onClick={handleSmartMatch}
                  disabled={isAnalyzingStyle || images.length === 0}
                  className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 text-[10px] font-medium hover:bg-emerald-500/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isAnalyzingStyle ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Wand2 className="w-3 h-3" />
                  )}
                  {t.smartMatch}
                </button>
              </div>
              
              <AnimatePresence>
                {isStyleExpanded && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-2">
                      {customStylePrompt && (
                        <button
                          onClick={() => setSelectedStyle({ id: 'custom', nameKey: 'customStyle', prompt: customStylePrompt } as any)}
                          className={`text-left px-3 py-2.5 rounded-xl text-[11px] transition-all border col-span-2 ${
                            selectedStyle.id === 'custom' 
                              ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                              : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-3 h-3" />
                            <span className="truncate">{t.customStyle}: {customStylePrompt.substring(0, 20)}...</span>
                          </div>
                        </button>
                      )}
                      {STYLES.slice(0, showAllStyles ? STYLES.length : 4).map(style => (
                        <button
                          key={style.id}
                          onClick={() => setSelectedStyle(style)}
                          className={`text-left px-3 py-2.5 rounded-xl text-[11px] transition-all border ${
                            selectedStyle?.id === style.id 
                              ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' 
                              : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                          }`}
                        >
                          {(t.styles as any)[style.nameKey]}
                        </button>
                      ))}
                    </div>
                    <button 
                      onClick={() => setShowAllStyles(!showAllStyles)}
                      className="w-full mt-2 py-1.5 text-[10px] font-mono uppercase tracking-widest text-white/20 hover:text-white/40 transition-colors flex items-center justify-center gap-1"
                    >
                      {showAllStyles ? t.showLess : t.showMore}
                      <ChevronRight className={`w-3 h-3 transition-transform ${showAllStyles ? '-rotate-90' : 'rotate-90'}`} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-white/40 mb-3">{t.referenceLabel}</label>
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group cursor-pointer border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-3 hover:border-emerald-400/50 hover:bg-emerald-400/5 transition-all"
              >
                <Upload className="w-6 h-6 text-white/20 group-hover:text-emerald-400 transition-colors" />
                <span className="text-xs text-white/40 group-hover:text-white/60">{t.uploadHint}</span>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  multiple 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {images.length > 0 && (
                <div className="grid grid-cols-3 gap-2 mt-4">
                  {images.map((img, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden group">
                      <img src={img} className="w-full h-full object-cover" alt="Ref" />
                      <button 
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-white/40 mb-3">{t.aspectRatio}</label>
                <select 
                  value={aspectRatio}
                  onChange={(e) => setAspectRatio(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-xs focus:outline-none"
                >
                  {ASPECT_RATIOS.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono uppercase tracking-wider text-white/40 mb-3">{t.quantity}</label>
                <select 
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-2 text-xs focus:outline-none"
                >
                  {QUANTITIES.map(q => <option key={q} value={q}>{q} {t.variations}</option>)}
                </select>
              </div>
            </div>

            <button 
              onClick={handleDesign}
              disabled={isGenerating || isResearching || (!idea && images.length === 0)}
              className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 disabled:bg-white/10 disabled:text-white/20 text-black font-bold rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              {isResearching ? (
                <>
                  <Search className="w-5 h-5 animate-pulse" />
                  <span>{t.researching}</span>
                </>
              ) : isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>{t.generating}</span>
                </>
              ) : (
                <>
                  <Layers className="w-5 h-5" />
                  <span>{t.generateBtn}</span>
                </>
              )}
            </button>

            {error && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 space-y-3"
              >
                <div className="flex items-center gap-2 text-red-400">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-xs font-bold">{error.title}</span>
                </div>
                <p className="text-[10px] text-red-400/70 leading-relaxed">
                  {error.desc}
                </p>
                
                {error.type === 'quota' && (
                  <div className="pt-2 border-t border-red-500/10 space-y-2">
                    <p className="text-[9px] text-white/40 font-medium">
                      {t.tryAlternatives}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { name: 'Arena.ai', url: 'https://arena.ai/' },
                        { name: 'Lexica', url: 'https://lexica.art/' },
                        { name: 'Leonardo', url: 'https://leonardo.ai/' },
                        { name: 'SeaArt', url: 'https://www.seaart.ai/' },
                        { name: 'Ideogram', url: 'https://ideogram.ai/' },
                        { name: 'Designer', url: 'https://designer.microsoft.com/' },
                        { name: 'GeminiGen', url: 'https://geminigen.ai/app/imagen' }
                      ].map(site => (
                        <a 
                          key={site.name}
                          href={site.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 px-2 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[9px] text-white/60 transition-colors border border-white/5"
                        >
                          <ExternalLink className="w-2.5 h-2.5" />
                          {site.name}
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                <button 
                  onClick={() => handleDesign()}
                  className="text-[10px] font-bold text-red-400 hover:text-red-300 underline underline-offset-2"
                >
                  {t.retry}
                </button>
              </motion.div>
            )}

            <div className="space-y-3 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <div className={`w-1.5 h-1.5 rounded-full ${!isDeepSearch ? 'bg-emerald-400 animate-pulse' : 'bg-white/10'}`} />
                  <span className={`text-[10px] font-mono uppercase tracking-widest ${!isDeepSearch ? 'text-emerald-400' : 'text-white/40'}`}>
                    {t.freeMode}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono uppercase tracking-widest ${isDeepSearch ? 'text-purple-400' : 'text-white/40'}`}>
                    {t.deepSearch}
                  </span>
                  <button 
                    onClick={() => setIsDeepSearch(!isDeepSearch)}
                    className={`w-10 h-5 rounded-full transition-colors relative ${isDeepSearch ? 'bg-purple-500' : 'bg-white/10'}`}
                  >
                    <motion.div 
                      animate={{ x: isDeepSearch ? 22 : 2 }}
                      className="absolute top-1 left-0 w-3 h-3 bg-white rounded-full shadow-sm"
                    />
                  </button>
                </div>
              </div>
              {isDeepSearch && (
                <p className="px-2 text-[9px] text-white/30 leading-tight italic">
                  {t.deepSearchNote}
                  <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="text-purple-400/60 hover:text-purple-400 ml-1 underline">
                    {t.billingLink}
                  </a>
                </p>
              )}
            </div>
          </section>

          {/* Inspiration Library Section */}
          <section className="glass rounded-3xl p-6 space-y-4">
            <button 
              onClick={() => setIsLibraryExpanded(!isLibraryExpanded)}
              className="w-full flex items-center justify-between text-xs font-mono uppercase tracking-wider text-white/40 hover:text-white/60 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                {t.inspirationLibrary}
              </div>
              <ChevronRight className={`w-4 h-4 transition-transform ${isLibraryExpanded ? 'rotate-90' : ''}`} />
            </button>

            <AnimatePresence>
              {isLibraryExpanded && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden space-y-6"
                >
                  {/* Library Search Bar */}
                  <form onSubmit={handleLibrarySearch} className="relative group">
                    <input 
                      type="text"
                      value={librarySearch}
                      onChange={(e) => setLibrarySearch(e.target.value)}
                      placeholder={t.librarySearchPlaceholder}
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-3 pl-10 pr-24 text-xs focus:outline-none focus:border-emerald-500/50 transition-all"
                    />
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-emerald-400 transition-colors" />
                    <button 
                      type="submit"
                      disabled={isLibrarySearching}
                      className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-emerald-500 text-black text-[10px] font-bold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isLibrarySearching ? <Loader2 className="w-3 h-3 animate-spin" /> : t.searchAll}
                    </button>
                  </form>

                  {/* In-Site Search Results */}
                  <AnimatePresence>
                    {libraryResults.length > 0 && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="space-y-4"
                      >
                        <div className="flex items-center justify-between px-1">
                          <span className="text-[10px] font-mono text-white/40 uppercase tracking-widest">
                            Found {libraryResults.length} Inspirations
                          </span>
                          <button 
                            onClick={() => setLibraryResults([])}
                            className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 transition-colors uppercase tracking-widest"
                          >
                            Clear
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
                          {libraryResults.map((result, idx) => (
                            <a 
                              key={idx}
                              href={result.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="group relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-white/5 hover:border-emerald-500/30 transition-all"
                            >
                              {result.imageUri ? (
                                <img 
                                  src={result.imageUri} 
                                  alt={result.title}
                                  className="w-full h-full object-cover transition-transform group-hover:scale-110"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    // Hide broken images or show placeholder
                                    (e.target as HTMLImageElement).style.display = 'none';
                                    (e.target as HTMLImageElement).parentElement!.classList.add('flex', 'items-center', 'justify-center');
                                    const span = document.createElement('span');
                                    span.className = 'text-[8px] text-white/20 text-center px-2';
                                    span.innerText = result.title;
                                    (e.target as HTMLImageElement).parentElement!.appendChild(span);
                                  }}
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center p-4 text-center">
                                  <span className="text-[10px] text-white/40 line-clamp-2">{result.title}</span>
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                                <span className="text-[7px] font-mono text-emerald-400 uppercase tracking-widest mb-0.5">{result.source || 'Inspiration'}</span>
                                <span className="text-[9px] text-white font-medium line-clamp-2 leading-tight">{result.title}</span>
                              </div>
                            </a>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {INSPIRATION_SITES.map((cat) => (
                    <div key={cat.category} className="space-y-3">
                      <h4 className="text-[10px] font-mono uppercase tracking-widest text-white/20 border-b border-white/5 pb-1">
                        {lang === 'zh' ? cat.categoryZh : cat.category}
                      </h4>
                      <div className="grid grid-cols-4 gap-3">
                        {cat.sites.map((site) => (
                          <div key={site.name} className="relative group/site">
                            <button
                              onClick={() => setActiveLibrarySite(site.url)}
                              className="w-full flex flex-col items-center gap-2 p-2 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all group"
                              title={site.name}
                            >
                              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/10 flex items-center justify-center p-1.5 group-hover:scale-110 transition-transform">
                                <img src={site.icon} alt={site.name} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                              </div>
                              <span className="text-[9px] text-white/40 truncate w-full text-center">{site.name}</span>
                            </button>
                            
                            {site.searchUrl && librarySearch.trim() && (
                              <button 
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  handleLibrarySearch(undefined, site.name);
                                }}
                                className="absolute -top-1 -right-1 p-1.5 bg-emerald-500 text-black rounded-lg opacity-0 group-hover/site:opacity-100 transition-opacity shadow-lg z-10"
                                title={`${t.searchOn} ${site.name}`}
                              >
                                {isLibrarySearching ? <Loader2 className="w-3 h-3 animate-spin" /> : <Search className="w-3 h-3" />}
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </section>

          {/* Insights Section */}
          <AnimatePresence>
            {analysis && (
              <motion.section 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="glass rounded-3xl p-6 overflow-hidden"
              >
                <button 
                  onClick={() => setIsAnalysisExpanded(!isAnalysisExpanded)}
                  className="w-full flex items-center justify-between text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <Search className="w-4 h-4" />
                    <span className="text-xs font-mono uppercase tracking-wider">{t.webInsights}</span>
                  </div>
                  <ChevronRight className={`w-4 h-4 transition-transform ${isAnalysisExpanded ? 'rotate-90' : ''}`} />
                </button>
                
                <AnimatePresence>
                  {isAnalysisExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, marginTop: 0 }}
                      animate={{ opacity: 1, height: 'auto', marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, marginTop: 0 }}
                      className="overflow-hidden space-y-4"
                    >
                      <p className="text-xs text-white/60 leading-relaxed italic border-l-2 border-emerald-500/30 pl-3">
                        "{analysis}"
                      </p>

                      {insights.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-[10px] font-mono uppercase tracking-widest text-white/30 flex items-center gap-1">
                            <ExternalLink className="w-3 h-3" />
                            {t.searchReferences}
                          </h4>
                          
                          {/* Inspiration Images Grid */}
                          <div className="grid grid-cols-2 gap-2">
                            {insights.filter(i => i.imageUri).map((insight, idx) => (
                              <div key={`img-${idx}`} className="relative aspect-video rounded-lg overflow-hidden border border-white/10 group">
                                <img 
                                  src={insight.imageUri} 
                                  className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                                  alt={insight.title}
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-2">
                                  <span className="text-[8px] text-white truncate">{insight.title}</span>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {insights.map((insight, idx) => (
                              <a 
                                key={idx}
                                href={insight.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 px-2 py-1 rounded-md text-white/50 hover:text-emerald-400 transition-all truncate max-w-[150px]"
                                title={insight.title}
                              >
                                {insight.title}
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Right Panel: Results */}
        <div className="lg:col-span-8">
          <div className="flex items-center justify-between mb-6">
            <button 
              onClick={() => setIsResultsExpanded(!isResultsExpanded)}
              className="flex items-center gap-3 text-white/40 hover:text-white/60 transition-colors"
            >
              <ChevronRight className={`w-5 h-5 transition-transform ${isResultsExpanded ? 'rotate-90' : ''}`} />
              <h2 className="text-xl font-display font-medium uppercase tracking-widest text-xs">
                {results.length > 0 ? `${results.length} ${t.variations}` : t.variations}
              </h2>
            </button>
          </div>

          <AnimatePresence>
            {isResultsExpanded && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
              >
                {results.length === 0 && !isGenerating ? (
                  <div className="h-full min-h-[500px] glass rounded-[3rem] flex flex-col items-center justify-center text-center p-12 border-dashed">
                    <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mb-6">
                      <ImageIcon className="w-8 h-8 text-white/20" />
                    </div>
                    <h2 className="text-2xl font-display font-medium mb-2">{t.emptyTitle}</h2>
                    <p className="text-white/40 max-w-sm">
                      {t.emptyDesc}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {isGenerating && (
                      <div className="aspect-square glass rounded-3xl flex flex-col items-center justify-center gap-4 animate-pulse">
                        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
                        <span className="text-xs font-mono text-white/40">{t.generating}</span>
                      </div>
                    )}
                    {results.map((result) => (
                      <motion.div 
                        key={result.id}
                        layoutId={result.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="group flex flex-col glass rounded-3xl overflow-hidden border border-white/5 hover:border-white/10 transition-all"
                      >
                        <div className="relative aspect-square overflow-hidden">
                          <img src={result.url} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" alt="Generated Design" />
                          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => setPreviewImage(result.url)}
                              className="p-2 bg-black/50 backdrop-blur-md rounded-xl hover:bg-black/70 transition-colors text-white"
                              title={t.preview}
                            >
                              <Maximize2 className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => handleDelete(result.id)}
                              className="p-2 bg-red-500/50 backdrop-blur-md rounded-xl hover:bg-red-500/70 transition-colors text-white"
                              title={t.delete}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div className="p-5 space-y-4">
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400">
                                {result.style || "Professional"}
                              </span>
                              <span className="text-[10px] font-mono text-white/20">
                                {new Date(result.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <h3 className="text-sm font-medium line-clamp-2 text-white/80 leading-snug">
                              {result.prompt || "Visionary Design"}
                            </h3>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <button 
                              onClick={() => {
                                const link = document.createElement('a');
                                link.href = result.url;
                                link.download = `design-${result.id}.png`;
                                link.click();
                              }}
                              className="flex items-center justify-center gap-2 py-2.5 bg-white text-black text-[11px] font-bold rounded-xl hover:bg-emerald-400 transition-colors"
                            >
                              <Download className="w-3.5 h-3.5" />
                              {t.download}
                            </button>
                            <button 
                              onClick={() => handleRegenerate(result)}
                              className="flex items-center justify-center gap-2 py-2.5 bg-white/5 text-white text-[11px] font-bold rounded-xl hover:bg-white/10 transition-colors border border-white/10"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              {t.regenerate}
                            </button>
                            <button 
                              onClick={() => handleEditPrompt(result.prompt)}
                              className="col-span-2 flex items-center justify-center gap-2 py-2.5 bg-white/5 text-white text-[11px] font-bold rounded-xl hover:bg-white/10 transition-colors border border-white/10"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              {t.editPrompt}
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-white/20">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="text-xs font-mono uppercase tracking-widest">Visionary AI Studio v1.0</span>
        </div>
        <div className="flex gap-8 text-[10px] font-mono uppercase tracking-widest">
          <a href="#" className="hover:text-white transition-colors">Documentation</a>
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
        </div>
      </footer>

      {/* Lightbox Preview */}
      <AnimatePresence>
        {previewImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-12 bg-black/95 backdrop-blur-sm"
            onClick={() => setPreviewImage(null)}
          >
            <button 
              className="absolute top-8 right-8 p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors z-[60]"
              onClick={() => setPreviewImage(null)}
            >
              <X className="w-6 h-6" />
            </button>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              src={previewImage} 
              className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
              alt="Preview"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* In-Site Library Viewer */}
      <AnimatePresence>
        {activeLibrarySite && (
          <motion.div 
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed inset-0 z-[60] flex flex-col bg-black/95 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setActiveLibrarySite(null)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex flex-col">
                  <span className="text-xs font-mono uppercase tracking-widest text-white/40">{t.inspirationLibrary}</span>
                  <span className="text-sm font-medium text-emerald-400">
                    {activeSite?.name}
                  </span>
                </div>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setActiveLibrarySite(null)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-bold transition-colors"
                >
                  {t.closeViewer}
                </button>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-8">
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="w-32 h-32 rounded-[2.5rem] bg-white/5 flex items-center justify-center p-6 border border-white/10 shadow-2xl"
              >
                <img 
                  src={activeSite?.icon} 
                  alt="Site Icon" 
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
              
              <div className="max-w-md space-y-3">
                <h3 className="text-3xl font-bold text-white tracking-tight">
                  {activeSite?.name} {t.masterWorkspace}
                </h3>
                <p className="text-white/40 leading-relaxed">
                  {t.masterConnectDesc}
                </p>
              </div>

              <div className="flex flex-col items-center gap-4">
                <button 
                  onClick={() => {
                    window.open(activeLibrarySite, '_blank', 'noopener,noreferrer');
                    // Keep the modal open but show it's connected
                  }}
                  className="px-10 py-5 bg-emerald-500 text-black rounded-2xl font-bold text-lg hover:bg-emerald-400 transition-all flex items-center gap-3 shadow-2xl shadow-emerald-500/20 group"
                >
                  <ExternalLink className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                  {t.launchMaster}
                </button>
                
                <p className="text-[10px] font-mono uppercase tracking-widest text-white/20">
                  Secure Connection Established
                </p>
              </div>

              {/* Decorative elements */}
              <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end opacity-20 pointer-events-none">
                <div className="space-y-1">
                  <div className="w-32 h-px bg-white/20" />
                  <div className="w-16 h-px bg-white/20" />
                </div>
                <div className="text-[8px] font-mono text-right">
                  MASTER_WORKSPACE_V1.0<br />
                  ENCRYPTED_TUNNEL_ACTIVE
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
