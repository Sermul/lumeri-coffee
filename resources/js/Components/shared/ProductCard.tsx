import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/Contexts/LanguageContext';
import { formatRupiah } from '@/lib/format';
import type { Product } from '@/types';

interface ProductCardProps {
    product: Product;
    index?: number;
}

export function ProductCard({ product, index = 0 }: ProductCardProps) {
    const isOutOfStock = product.stock <= 0;
    const { t } = useLanguage();

    return (
        <motion.article
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            whileHover={{ y: -6 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
                duration: 0.5,
                delay: (index % 4) * 0.07,
                ease: [0.22, 1, 0.36, 1],
            }}
            className="group flex flex-col justify-between rounded-2xl bg-pure-white p-4 ring-1 ring-black/[0.06] shadow-[0_8px_28px_-6px_rgba(43,27,22,0.09)] transition-all duration-300 hover:ring-caramel/30 hover:shadow-[0_22px_48px_-12px_rgba(43,27,22,0.16)]"
        >
            <div>
                <Link
                    href={`/products/${product.slug}`}
                    className="relative block overflow-hidden rounded-xl bg-[#F5F3EF]"
                >
                    {product.image ? (
                        <img
                            src={`/storage/${product.image}`}
                            alt={product.name}
                            className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center bg-[#FAF8F5] px-4 text-center">
                            <span className="font-serif text-2xl tracking-[0.2em] text-espresso/80">
                                LUMÉRI
                            </span>
                            <span className="mt-1.5 text-[10px] tracking-[0.22em] text-caramel uppercase">
                                {product.category?.name ?? 'Specialty Coffee'}
                            </span>
                        </div>
                    )}

                    {isOutOfStock && (
                        <span className="absolute top-3 right-3 rounded-full bg-espresso/90 px-3 py-1 text-[10px] font-semibold tracking-wider text-cream uppercase backdrop-blur-xs">
                            {t('Out of Stock', 'Stok Habis')}
                        </span>
                    )}
                </Link>

                <div className="mt-4 space-y-1 px-1">
                    <h3 className="text-base font-semibold text-espresso">
                        <Link
                            href={`/products/${product.slug}`}
                            className="transition-colors duration-200 group-hover:text-caramel"
                        >
                            {product.name}
                        </Link>
                    </h3>

                    {product.category && (
                        <p className="text-xs text-muted-foreground">
                            {product.category.name}
                        </p>
                    )}

                    <p className="line-clamp-2 pt-0.5 text-xs leading-relaxed text-muted-foreground/85">
                        {product.description}
                    </p>
                </div>
            </div>

            <div className="mt-5 flex items-center justify-between px-1 pt-2">
                <div>
                    <span className="text-sm font-semibold text-espresso">
                        {formatRupiah(product.price)}
                    </span>
                    <span className="ml-2 text-[11px] text-muted-foreground">
                        {isOutOfStock
                            ? t('Unavailable', 'Habis')
                            : `${product.stock} ${t('in stock', 'tersedia')}`}
                    </span>
                </div>

                <Link
                    href={`/products/${product.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FAF8F5] px-3.5 py-1.5 text-xs font-medium text-espresso transition-all duration-300 group-hover:bg-espresso group-hover:text-pure-white"
                >
                    <span>{t('Details', 'Detail')}</span>
                    <ArrowUpRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
            </div>
        </motion.article>
    );
}
