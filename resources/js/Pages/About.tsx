import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { useLanguage } from '@/Contexts/LanguageContext';
import { MainLayout } from '@/Layouts/MainLayout';

export default function About() {
    const { t } = useLanguage();
    const [ownerImageMissing, setOwnerImageMissing] = useState(false);
    const [placeImageMissing, setPlaceImageMissing] = useState(false);
    const [teamGroupMissing, setTeamGroupMissing] = useState(false);

    const teamMembers = [
        {
            roleEn: 'Founder & Owner',
            roleId: 'Pendiri & Pemilik',
            nameEn: 'Seri Muliani Lubis',
            nameId: 'Seri Muliani Lubis',
            image: '/images/team/owner.png',
            isOwnerSlot: true,
        },
        {
            roleEn: 'Chief Executive Officer',
            roleId: 'Chief Executive Officer',
            nameEn: 'Raka Mahendra',
            nameId: 'Raka Mahendra',
            image: '/images/team/ceo.jpg',
            isOwnerSlot: false,
        },
        {
            roleEn: 'Head Barista & Quality',
            roleId: 'Head Barista & Kualitas',
            nameEn: 'Dimas Pratama',
            nameId: 'Dimas Pratama',
            image: '/images/team/head-barista.jpg',
            isOwnerSlot: false,
        },
    ];

    const highlights = [
        {
            titleEn: 'Curated Origins',
            titleId: 'Biji Pilihan',
            subtitleEn: 'Selected seasonal harvests',
            subtitleId: 'Panen musiman terpilih',
        },
        {
            titleEn: 'Small-Batch Roast',
            titleId: 'Sangrai Skala Kecil',
            subtitleEn: 'Precision weekly roasting',
            subtitleId: 'Disangrai presisi tiap minggu',
        },
        {
            titleEn: 'Daily Ritual',
            titleId: 'Ritual Harian',
            subtitleEn: 'Espresso, filter & cold brew',
            subtitleId: 'Espresso, filter & cold brew',
        },
    ];

    return (
        <MainLayout title={`${t('About Us', 'Tentang Kami')} — LUMÉRI Coffee`}>
            {/* Clean Compact Header */}
            <section className="bg-pure-white pt-14 pb-10 sm:pt-20 sm:pb-12">
                <div className="lumeri-container">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-3xl"
                    >
                        <h1 className="text-3xl leading-tight font-bold tracking-tight text-espresso sm:text-4xl">
                            {t(
                                'Specialty coffee crafted for unhurried mornings.',
                                'Kopi spesialti untuk pagi yang lebih tenang.',
                            )}
                        </h1>
                        <p className="mt-3 text-base text-muted-foreground">
                            {t(
                                'Small-batch roastery focused on clean flavors, honest sourcing, and everyday brewing.',
                                'Roastery skala kecil dengan fokus pada rasa yang bersih, biji pilihan, dan seduhan harian.',
                            )}
                        </p>
                    </motion.div>
                </div>
            </section>

            {/* Visual Team & Leadership Grid */}
            <section className="bg-pure-white py-8 sm:py-12">
                <div className="lumeri-container">
                    <div className="mb-8 flex items-end justify-between">
                        <h2 className="text-2xl font-bold tracking-tight text-espresso">
                            {t('People behind LUMÉRI', 'Tim di balik LUMÉRI')}
                        </h2>
                    </div>

                    <div className="grid gap-8 md:grid-cols-3">
                        {teamMembers.map((member, idx) => (
                            <motion.article
                                key={member.roleEn}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -6 }}
                                viewport={{ once: true, amount: 0.15 }}
                                transition={{
                                    duration: 0.5,
                                    delay: idx * 0.08,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="group overflow-hidden rounded-2xl bg-pure-white p-4 ring-1 ring-black/[0.06] shadow-[0_8px_28px_-6px_rgba(43,27,22,0.08)] transition-all duration-300 hover:shadow-[0_20px_44px_-12px_rgba(43,27,22,0.14)]"
                            >
                                <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-neutral-50">
                                    {member.isOwnerSlot && ownerImageMissing ? (
                                        <div className="flex h-full w-full flex-col items-center justify-center bg-neutral-50 px-6 text-center">
                                            <p className="text-sm font-semibold text-espresso">
                                                {t('Owner Portrait', 'Foto Pemilik')}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                public/images/team/owner.png
                                            </p>
                                        </div>
                                    ) : (
                                        <img
                                            src={member.image}
                                            alt={t(member.nameEn, member.nameId)}
                                            onError={() => {
                                                if (member.isOwnerSlot) {
                                                    setOwnerImageMissing(true);
                                                }
                                            }}
                                            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                                        />
                                    )}
                                </div>

                                <div className="mt-4 px-1 pb-1">
                                    <h3 className="text-base font-semibold text-espresso">
                                        {t(member.nameEn, member.nameId)}
                                    </h3>
                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                        {t(member.roleEn, member.roleId)}
                                    </p>
                                </div>
                            </motion.article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team Group & Roastery Space Showcase (Below Team & Owner Portraits) */}
            <section className="bg-pure-white py-10 sm:py-14">
                <div className="lumeri-container">
                    <div className="mb-6">
                        <h2 className="text-2xl font-bold tracking-tight text-espresso">
                            {t('Our Team & Roastery Space', 'Tim & Tempat Kami')}
                        </h2>
                    </div>

                    <div className="grid gap-8 lg:grid-cols-2">
                        {/* Team Group Photo (Men & Women in LUMÉRI Apparel) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden rounded-3xl bg-[#F7F6F4] ring-1 ring-black/[0.06] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)]"
                        >
                            {!teamGroupMissing ? (
                                <img
                                    src="/images/team/team-group.jpg"
                                    alt="LUMÉRI Coffee Team"
                                    onError={() => setTeamGroupMissing(true)}
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            ) : (
                                <div className="flex aspect-[16/10] flex-col justify-between bg-espresso p-8 text-pure-white">
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-bold text-pure-white">
                                            {t('LUMÉRI Coffee Team', 'Tim LUMÉRI Coffee')}
                                        </h3>
                                        <p className="text-xs leading-relaxed text-warm-beige/85">
                                            {t(
                                                'Group photo slot for our baristas & roasters.',
                                                'Slot foto bersama tim barista & roaster.',
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-warm-beige">
                                            public/images/team/team-group.jpg
                                        </span>
                                    </div>
                                </div>
                            )}
                        </motion.div>

                        {/* Brand Roastery Space */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.15 }}
                            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden rounded-3xl bg-[#F7F6F4] ring-1 ring-black/[0.06] shadow-[0_12px_36px_-10px_rgba(0,0,0,0.08)]"
                        >
                            {!placeImageMissing ? (
                                <img
                                    src="/images/roastery-space.jpg"
                                    alt="LUMÉRI Coffee Roastery & Tasting Room"
                                    onError={() => setPlaceImageMissing(true)}
                                    className="aspect-[16/10] w-full object-cover"
                                />
                            ) : (
                                <div className="flex aspect-[16/10] flex-col justify-between bg-espresso p-8 text-pure-white">
                                    <div className="space-y-2">
                                        <h3 className="text-xl font-bold text-pure-white">
                                            LUMÉRI Coffee Roastery &amp; Tasting Bar
                                        </h3>
                                        <p className="text-xs leading-relaxed text-warm-beige/85">
                                            {t(
                                                'Our dedicated roasting studio and tasting space.',
                                                'Studio sangrai dan ruang cicip kami.',
                                            )}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="inline-block rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-warm-beige">
                                            public/images/roastery-space.jpg
                                        </span>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Compact 3-Card Pillars + CTA */}
            <section className="bg-pure-white py-12 sm:py-16">
                <div className="lumeri-container">
                    <div className="grid gap-6 md:grid-cols-3">
                        {highlights.map((item, idx) => (
                            <motion.div
                                key={item.titleEn}
                                initial={{ opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -5 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    duration: 0.45,
                                    delay: idx * 0.08,
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="rounded-2xl bg-[#FAFAFA] p-6 ring-1 ring-black/[0.05] shadow-[0_4px_20px_-6px_rgba(0,0,0,0.06)] transition-all duration-300 hover:bg-pure-white hover:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.12)]"
                            >
                                <h3 className="text-base font-semibold text-espresso">
                                    {t(item.titleEn, item.titleId)}
                                </h3>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {t(item.subtitleEn, item.subtitleId)}
                                </p>
                            </motion.div>
                        ))}
                    </div>

                    <div className="mt-10 flex flex-wrap items-center gap-4">
                        <Link href="/shop">
                            <Button className="bg-espresso px-6 text-cream hover:bg-dark-coffee">
                                {t('Explore Collection', 'Jelajahi Koleksi')}
                                <ArrowRight className="ml-1.5 size-4" />
                            </Button>
                        </Link>
                        <Link href="/contact">
                            <Button
                                variant="outline"
                                className="border-border bg-pure-white text-espresso hover:border-caramel"
                            >
                                {t('Contact Us', 'Hubungi Kami')}
                            </Button>
                        </Link>
                    </div>
                </div>
            </section>
        </MainLayout>
    );
}
