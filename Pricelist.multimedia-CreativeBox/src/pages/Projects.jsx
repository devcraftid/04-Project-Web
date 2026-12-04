import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '../lib/supabase';
import { Play, X, ChevronLeft, ChevronRight, ExternalLink, Calendar, Film, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Semua');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setProjects(data);
    } catch (error) {
      console.error("Error fetching projects:", error);
    } finally {
      setLoading(false);
    }
  };

  // Video parsing & formatting helper
  const getVideoDetails = (url) => {
    if (!url) return null;
    const trimmed = url.trim();

    // 1. YouTube (standard watch, shorts, youtu.be, embed, live, m.youtube.com)
    const ytMatch = trimmed.match(/(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    if (ytMatch && ytMatch[1]) {
      const isShort = trimmed.includes('/shorts/');
      return {
        type: 'youtube',
        id: ytMatch[1],
        isVertical: isShort,
        embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&mute=1&playsinline=1&rel=0`,
        originalUrl: trimmed,
        thumbnail: `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`,
        label: isShort ? 'YouTube Shorts' : 'YouTube Video'
      };
    }

    // 2. Instagram (Reels, Posts, TV)
    const igMatch = trimmed.match(/instagram\.com\/(reel|reels|p|tv)\/([a-zA-Z0-9_-]+)/i);
    if (igMatch && igMatch[2]) {
      const rawType = igMatch[1].toLowerCase();
      const postType = rawType === 'reels' ? 'reel' : rawType;
      const postId = igMatch[2];
      const isVertical = postType === 'reel';
      return {
        type: 'instagram',
        id: postId,
        postType,
        isVertical: isVertical,
        embedUrl: `https://www.instagram.com/${postType}/${postId}/embed/`,
        originalUrl: `https://www.instagram.com/${postType}/${postId}/`,
        thumbnail: null,
        label: postType === 'reel' ? 'Instagram Reel' : 'Instagram Video'
      };
    }

    // 3. TikTok
    const tiktokMatch = trimmed.match(/tiktok\.com\/(?:@[a-zA-Z0-9_.]+\/video\/|v\/)?([0-9]+)/i);
    if (tiktokMatch && tiktokMatch[1]) {
      return {
        type: 'tiktok',
        id: tiktokMatch[1],
        isVertical: true,
        embedUrl: `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`,
        originalUrl: trimmed,
        thumbnail: null,
        label: 'TikTok Video'
      };
    }

    // 4. Direct Video Files (MP4, WebM, OGG, MOV, M4V)
    if (/\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(trimmed)) {
      return {
        type: 'direct',
        url: trimmed,
        originalUrl: trimmed,
        isVertical: false,
        embedUrl: null,
        thumbnail: null,
        label: 'Video Player'
      };
    }

    // 5. Vimeo
    const vimeoMatch = trimmed.match(/vimeo\.com\/([0-9]+)/i);
    if (vimeoMatch && vimeoMatch[1]) {
      return {
        type: 'vimeo',
        id: vimeoMatch[1],
        isVertical: false,
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
        originalUrl: trimmed,
        thumbnail: null,
        label: 'Vimeo Video'
      };
    }

    // 6. Google Drive video preview
    const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
    if (driveMatch && driveMatch[1]) {
      return {
        type: 'drive',
        id: driveMatch[1],
        isVertical: false,
        embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
        originalUrl: trimmed,
        thumbnail: null,
        label: 'Google Drive Video'
      };
    }

    // Generic iframe fallback
    return {
      type: 'generic',
      embedUrl: trimmed,
      originalUrl: trimmed,
      isVertical: false,
      thumbnail: null,
      label: 'Video Player'
    };
  };

  const getThumbnailUrl = (item) => {
    if (item.image_url) return item.image_url;
    if (item.video_url) {
      const video = getVideoDetails(item.video_url);
      if (video?.thumbnail) return video.thumbnail;
      if (video?.type === 'instagram') {
        return 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=600&auto=format&fit=crop&q=80';
      }
      return 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=600&auto=format&fit=crop&q=80';
    }
    return 'https://placehold.co/600x600/f8fafc/64748b?text=Creative+Box';
  };

  // Build filter tabs dynamically from project types & categories
  const categoryTabs = Array.from(
    new Set(projects.map((p) => p.category).filter(Boolean))
  );
  const filterTabs = [
    'Semua',
    ...(projects.some((p) => !p.video_url) ? ['Foto'] : []),
    ...(projects.some((p) => Boolean(p.video_url)) ? ['Video & Reel'] : []),
    ...categoryTabs,
  ];

  const filteredProjects = projects.filter((item) => {
    if (activeFilter === 'Semua') return true;
    if (activeFilter === 'Foto') return !item.video_url;
    if (activeFilter === 'Video & Reel') return Boolean(item.video_url);
    return item.category === activeFilter;
  });

  // Next / Previous Navigation within filtered list
  const currentIndex = selectedProject
    ? filteredProjects.findIndex((p) => p.id === selectedProject.id)
    : -1;

  const handlePrev = useCallback((e) => {
    e?.stopPropagation();
    if (filteredProjects.length === 0) return;
    if (currentIndex > 0) {
      setSelectedProject(filteredProjects[currentIndex - 1]);
    } else {
      setSelectedProject(filteredProjects[filteredProjects.length - 1]);
    }
  }, [currentIndex, filteredProjects]);

  const handleNext = useCallback((e) => {
    e?.stopPropagation();
    if (filteredProjects.length === 0) return;
    if (currentIndex < filteredProjects.length - 1) {
      setSelectedProject(filteredProjects[currentIndex + 1]);
    } else {
      setSelectedProject(filteredProjects[0]);
    }
  }, [currentIndex, filteredProjects]);

  // Lock background scroll when modal is open
  useEffect(() => {
    if (selectedProject) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedProject]);

  // Keyboard navigation (ESC, ArrowLeft, ArrowRight)
  useEffect(() => {
    if (!selectedProject) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedProject(null);
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedProject, handlePrev, handleNext]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-800 font-bold">
        <div className="w-8 h-8 border-4 border-amber-400 border-t-amber-600 rounded-full animate-spin mr-3" />
        Memuat Galeri Project...
      </div>
    );
  }

  return (
    <div className="w-full max-w-full overflow-hidden bg-slate-50 pt-24 sm:pt-32 md:pt-40 pb-20 min-h-screen">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      >
        {/* Header Section */}
        <div className="mb-8 sm:mb-12 text-center sm:text-left">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-amber-100/80 border border-amber-300 text-amber-900 text-xs font-bold uppercase tracking-wider mb-2.5">
            <span>Portofolio & Dokumentasi</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-slate-900 tracking-tight">
            Project Update !
          </h1>
          <p className="text-slate-500 text-xs sm:text-base mt-2 max-w-2xl">
            Kumpulan hasil karya, liputan event, dan dokumentasi multimedia terbaru. Klik gambar atau video untuk memutar langsung di website.
          </p>
          <div className="w-20 h-1.5 bg-gradient-to-r from-amber-400 to-amber-500 rounded-full mt-4 mx-auto sm:mx-0" />
        </div>

        {/* Filter Tabs */}
        {projects.length > 0 && (
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mb-8 sm:mb-10">
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveFilter(tab)}
                  className={`relative px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-950'
                      : 'text-slate-600 hover:text-secondary bg-white border border-slate-200/80 hover:border-slate-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="gallery-filter-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 bg-primary rounded-full shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{tab}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Masonry Project Gallery with Animated Reflow & Hover Captions */}
        {projects.length === 0 ? (
          <div className="text-center py-20 text-slate-500 bg-white border border-dashed border-slate-300 rounded-3xl mb-12 shadow-xs">
            <Film size={40} className="mx-auto text-slate-300 mb-3" />
            <p className="font-semibold text-slate-700">Belum ada project yang ditambahkan oleh Admin.</p>
            <p className="text-xs text-slate-400 mt-1">Silakan tambahkan data melalui panel admin.</p>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-16 text-slate-500 bg-white border border-dashed border-slate-300 rounded-3xl mb-12">
            <p className="font-semibold text-slate-700">Tidak ada project pada kategori &ldquo;{activeFilter}&rdquo;.</p>
          </div>
        ) : (
          <motion.div
            layout
            className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 sm:gap-5 space-y-4 sm:space-y-5 mb-16"
          >
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((item, idx) => {
                const video = getVideoDetails(item.video_url);
                const aspectClasses = [
                  'aspect-[4/5]',
                  'aspect-square',
                  'aspect-[4/3]',
                  'aspect-[3/4]',
                ];
                const frameAspect = aspectClasses[idx % aspectClasses.length];

                return (
                  <motion.div
                    layout
                    key={item.id || idx}
                    initial={{ opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.92 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => setSelectedProject(item)}
                    className={`break-inside-avoid group relative ${frameAspect} w-full overflow-hidden rounded-2xl bg-slate-900 shadow-sm hover:shadow-xl transition-shadow duration-300 cursor-pointer border border-slate-200/80 hover:border-primary active:scale-[0.99]`}
                  >
                    {/* Thumbnail Image */}
                    <img
                      loading="lazy"
                      src={getThumbnailUrl(item)}
                      alt={item.title || 'Project'}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                    />

                    {/* Hover Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-secondary/95 via-secondary/35 to-transparent opacity-70 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                    {/* Type Badge (Top Right) */}
                    {item.video_url ? (
                      <div className="absolute top-3 right-3 z-10">
                        <div className="bg-black/65 backdrop-blur-md text-white px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border border-white/20 shadow-sm">
                          <Play fill="currentColor" size={10} className="text-primary" />
                          <span>{video?.isVertical ? 'Reel' : 'Video'}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-black/65 backdrop-blur-md text-white p-1.5 rounded-full border border-white/20 shadow-sm">
                          <ImageIcon size={12} className="text-slate-200" />
                        </div>
                      </div>
                    )}

                    {/* Center Play Button for Videos */}
                    {item.video_url && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <div className="w-12 h-12 rounded-full bg-primary/95 text-slate-950 flex items-center justify-center shadow-lg transform transition-transform duration-300 group-hover:scale-110 pl-0.5">
                          <Play fill="currentColor" size={20} className="text-slate-950" />
                        </div>
                      </div>
                    )}

                    {/* Hover Caption */}
                    <div className="absolute inset-x-0 bottom-0 p-4 text-left z-10 sm:opacity-0 sm:translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                      {item.client_name && (
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-primary line-clamp-1 block mb-0.5">
                          {item.client_name}
                        </span>
                      )}
                      <h3 className="text-white font-bold text-sm sm:text-base line-clamp-2 leading-snug drop-shadow-sm">
                        {item.title || 'Project Update'}
                      </h3>
                      {item.category && (
                        <span className="inline-block mt-1.5 text-[10px] font-semibold text-slate-200 bg-white/15 px-2 py-0.5 rounded-full backdrop-blur-xs">
                          {item.category}
                        </span>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Modal Lightbox (Portaled to document.body so fixed inset-0 always matches viewport) */}
        {typeof document !== 'undefined' &&
          createPortal(
            <AnimatePresence>
              {selectedProject && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-[90] flex items-center justify-center bg-black/95 backdrop-blur-md p-3 sm:p-5 md:p-6 overflow-hidden"
                  onClick={() => setSelectedProject(null)}
                >
              {/* Top Action Bar (Close button) */}
              <div className="fixed top-3 right-3 sm:top-5 sm:right-6 z-[95] flex items-center gap-2">
                <button
                  aria-label="Tutup Project"
                  className="text-white hover:text-amber-400 bg-slate-900/80 hover:bg-slate-800 p-2.5 rounded-full backdrop-blur-md transition-all min-h-[44px] min-w-[44px] flex items-center justify-center shadow-2xl active:scale-95 border border-white/20 cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedProject(null);
                  }}
                >
                  <X size={22} />
                </button>
              </div>

              {/* Prev Button (Floating Left for Desktop) */}
              {filteredProjects.length > 1 && (
                <button
                  aria-label="Project Sebelumnya"
                  className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-[95] text-white/90 hover:text-white bg-slate-900/80 hover:bg-slate-800 p-3 rounded-full backdrop-blur-md transition-all min-h-[44px] min-w-[44px] hidden sm:flex items-center justify-center shadow-2xl active:scale-95 border border-white/15 cursor-pointer"
                  onClick={handlePrev}
                >
                  <ChevronLeft size={26} />
                </button>
              )}

              {/* Next Button (Floating Right for Desktop) */}
              {filteredProjects.length > 1 && (
                <button
                  aria-label="Project Selanjutnya"
                  className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-[95] text-white/90 hover:text-white bg-slate-900/80 hover:bg-slate-800 p-3 rounded-full backdrop-blur-md transition-all min-h-[44px] min-w-[44px] hidden sm:flex items-center justify-center shadow-2xl active:scale-95 border border-white/15 cursor-pointer"
                  onClick={handleNext}
                >
                  <ChevronRight size={26} />
                </button>
              )}
              
              {/* Modal Container */}
              <motion.div
                initial={{ scale: 0.94, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.94, opacity: 0 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                className={`relative flex flex-col w-full max-h-[94dvh] sm:max-h-[94vh] overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 border border-white/15 shadow-2xl ${
                  selectedProject.video_url
                    ? (getVideoDetails(selectedProject.video_url)?.isVertical 
                        ? "max-w-[390px] sm:max-w-[420px]" 
                        : "max-w-4xl")
                    : "max-w-4xl"
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Media Container — Always immediately visible without scrolling */}
                <div className="relative w-full bg-black flex items-center justify-center shrink-0">
                  {selectedProject.video_url ? (
                    (() => {
                      const video = getVideoDetails(selectedProject.video_url);

                      // Direct Video (MP4 / WebM / Cloud file)
                      if (video?.type === 'direct') {
                        return (
                          <div className="w-full h-[52dvh] sm:h-[60vh] max-h-[540px] flex items-center justify-center bg-black p-1">
                            <video 
                              key={video.url}
                              controls 
                              autoPlay 
                              muted
                              playsInline 
                              preload="metadata"
                              loop
                              src={video.url} 
                              className="h-full w-full object-contain rounded-t-xl bg-black"
                            >
                              Browser Anda tidak mendukung pemutar video.
                            </video>
                          </div>
                        );
                      }

                      // Instagram Reel / Post
                      if (video?.type === 'instagram') {
                        return (
                          <div className="w-full h-[70dvh] sm:h-[74vh] max-h-[700px] flex items-center justify-center bg-white relative overflow-hidden">
                            <iframe
                              src={video.embedUrl}
                              title={selectedProject.title}
                              className="w-full h-full border-0 bg-white"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                              loading="eager"
                            />
                          </div>
                        );
                      }

                      // Vertical Video (YouTube Shorts / TikTok)
                      if (video?.isVertical) {
                        return (
                          <div className="w-full aspect-[9/16] h-[54dvh] sm:h-[58vh] max-h-[520px] mx-auto bg-black flex items-center justify-center relative">
                            <iframe
                              src={video.embedUrl}
                              title={selectedProject.title}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                              loading="eager"
                            />
                          </div>
                        );
                      }

                      // Landscape Standard Video (YouTube 16:9, Vimeo, etc.)
                      return (
                        <div className="w-full aspect-video max-h-[52dvh] sm:max-h-[60vh] md:max-h-[65vh] bg-black flex items-center justify-center relative">
                          <iframe
                            src={video?.embedUrl || selectedProject.video_url}
                            title={selectedProject.title}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                            loading="eager"
                          />
                        </div>
                      );
                    })()
                  ) : (
                    // Photo / Image Lightbox
                    <div className="w-full h-[52dvh] sm:h-[62vh] max-h-[580px] flex items-center justify-center bg-black p-2">
                      <img
                        src={selectedProject.image_url || 'https://placehold.co/800x600?text=Creative+Box'}
                        alt={selectedProject.title}
                        className="h-full w-full object-contain rounded-xl shadow-2xl"
                      />
                    </div>
                  )}
                </div>
                
                {/* Information Card (Compact & Scrollable if description is long) */}
                <div className="w-full bg-slate-900/98 backdrop-blur-2xl p-3.5 sm:p-5 border-t border-white/10 text-left flex-1 min-h-0 overflow-y-auto">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1 flex-wrap">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                        <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider">
                          {selectedProject.video_url ? (getVideoDetails(selectedProject.video_url)?.label || 'Video Player') : 'Photo Gallery'}
                        </span>
                        {selectedProject.client_name && (
                          <span className="text-[11px] text-slate-300 bg-white/10 px-2 py-0.5 rounded-full font-medium">
                            Klien: {selectedProject.client_name}
                          </span>
                        )}
                      </div>
                      <h3 className="text-white text-sm sm:text-lg font-bold leading-snug line-clamp-2">
                        {selectedProject.title}
                      </h3>
                    </div>

                    {/* External Link button */}
                    {selectedProject.video_url && (() => {
                      const video = getVideoDetails(selectedProject.video_url);
                      const isInstagram = video?.type === 'instagram';
                      const isYouTube = video?.type === 'youtube';

                      return (
                        <a 
                          href={video?.originalUrl || selectedProject.video_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            if (isInstagram && typeof navigator !== 'undefined') {
                              const ua = navigator.userAgent || '';
                              if (/Android/i.test(ua)) {
                                e.preventDefault();
                                const igPath = video?.id ? `${video?.postType || 'reel'}/${video.id}` : '_u/creativebox.idn';
                                window.location.href = `intent://instagram.com/${igPath}/#Intent;package=com.instagram.android;scheme=https;end`;
                                setTimeout(() => { window.location.href = video?.originalUrl || 'https://www.instagram.com/creativebox.idn/'; }, 1500);
                              } else if (/iPhone|iPad|iPod/i.test(ua)) {
                                e.preventDefault();
                                window.location.href = `instagram://media?id=${video?.id || ''}`;
                                setTimeout(() => { window.location.href = video?.originalUrl || 'https://www.instagram.com/creativebox.idn/'; }, 1500);
                              }
                            }
                          }}
                          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl transition-all shrink-0 self-start sm:self-auto active:scale-95 shadow-md cursor-pointer ${
                            isInstagram 
                              ? "bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-white hover:opacity-90"
                              : isYouTube
                              ? "bg-red-600 hover:bg-red-700 text-white"
                              : "bg-white/10 hover:bg-white/20 text-white border border-white/15"
                          }`}
                          title="Buka tautan asli di tab baru / aplikasi"
                        >
                          <ExternalLink size={13} />
                          <span>{isInstagram ? 'Buka di Instagram' : isYouTube ? 'Buka di YouTube' : 'Buka Sumber Asli'}</span>
                        </a>
                      );
                    })()}
                  </div>

                  {selectedProject.description && (
                    <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-h-16 sm:max-h-24 overflow-y-auto whitespace-pre-wrap pr-1">
                      {selectedProject.description}
                    </p>
                  )}

                  {selectedProject.date_completed && (
                    <div className="mt-2 text-[11px] text-slate-400 flex items-center gap-1.5">
                      <Calendar size={12} />
                      <span>Selesai: {new Date(selectedProject.date_completed).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                    </div>
                  )}

                  {/* Mobile Prev / Next Controls */}
                  {projects.length > 1 && (
                    <div className="flex sm:hidden items-center justify-between pt-2.5 mt-2.5 border-t border-white/10">
                      <button
                        onClick={handlePrev}
                        className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold flex items-center gap-1 active:bg-white/20 cursor-pointer"
                      >
                        <ChevronLeft size={14} /> Sebelumnya
                      </button>
                      <span className="text-[11px] text-slate-400 font-medium">
                        {currentIndex + 1} dari {projects.length}
                      </span>
                      <button
                        onClick={handleNext}
                        className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold flex items-center gap-1 active:bg-white/20 cursor-pointer"
                      >
                        Selanjutnya <ChevronRight size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            </motion.div>
              )}
            </AnimatePresence>,
            document.body
          )}

      </motion.div>
    </div>
  );
}
