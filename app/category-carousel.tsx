'use client';

import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, Pause, Play} from 'lucide-react';
import Art from './art';

type PreviewProduct = {id: string; name: string; image?: string};

export default function CategoryCarousel<T extends PreviewProduct>({
  category, products, onCategory, onProduct,
}: {
  category: string;
  products: T[];
  onCategory: () => void;
  onProduct: (product: T) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(true);
  const count = products.length;
  const position = count ? index % count : 0;
  const product = products[position];
  const [failedImage, setFailedImage] = useState('');
  const isPaused = paused ?? reducedMotion;

  useEffect(() => {
    if (count < 2) return;
    const node = root.current;
    if (!node) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => setReducedMotion(motion.matches);
    updateMotion();
    motion.addEventListener('change', updateMotion);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), {threshold: 0.25});
    observer.observe(node);
    return () => {
      motion.removeEventListener('change', updateMotion);
      observer.disconnect();
    };
  }, [count]);

  useEffect(() => {
    if (count < 2 || !visible || hovered || focused || isPaused) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') setIndex(i => (i + 1) % count);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [count, focused, hovered, isPaused, visible]);

  function move(direction: number) {
    setIndex(i => (i + direction + count) % count);
  }

  return (
    <article
      ref={root}
      className="category-preview"
      aria-label={category}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <button
        type="button"
        className="category-preview-photo"
        aria-label={product ? 'Ver detalhes: ' + product.name : 'Ver categoria: ' + category}
        onClick={() => product ? onProduct(product) : onCategory()}
      >
        {product?.image && product.image !== failedImage
          ? <img key={product.image} src={product.image} alt="" loading="lazy" decoding="async" onError={() => setFailedImage(product.image!)} />
          : <Art type={/Tacos|Bolas|Acessórios|Matraquilhos/.test(category) ? 1 : 0} />}
      </button>
      {count > 1 && <div className="category-preview-controls">
        <button type="button" aria-label={category + ': produto anterior'} onClick={() => move(-1)}><ArrowLeft size={16} /></button>
        <span aria-label={'Produto ' + (position + 1) + ' de ' + count}>{position + 1}/{count}</span>
        <button type="button" aria-label={category + ': produto seguinte'} onClick={() => move(1)}><ArrowRight size={16} /></button>
        <button type="button" aria-label={(isPaused ? 'Reproduzir carrossel: ' : 'Pausar carrossel: ') + category} onClick={() => setPaused(!isPaused)}>
          {isPaused ? <Play size={15} /> : <Pause size={15} />}
        </button>
      </div>}
      <button type="button" className="category-preview-link" onClick={onCategory}>
        <span>{category}</span><ArrowRight size={21} aria-hidden="true" />
      </button>
      <small>{count} {count === 1 ? 'produto' : 'produtos'}</small>
      {product && <button type="button" className="category-preview-name" onClick={() => onProduct(product)}>{product.name}</button>}
    </article>
  );
}
