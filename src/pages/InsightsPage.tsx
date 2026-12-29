import { Link } from 'react-router-dom';
import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Headphones, TrendingUp, Trophy } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { getArtistAppearances, getGenreCounts, getSingleAppearanceArtistCount } from '../data/insights';
import { artistImageUrls } from '../data/artist-images';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Filler,
    Title,
    Tooltip,
    Legend
);

function InsightsPage() {
    const [hallOfFameSlideIndex, setHallOfFameSlideIndex] = useState(0);
    const genreCounts = getGenreCounts();
    const hallOfFameArtists = getArtistAppearances();
    const singleAppearanceArtistCount = getSingleAppearanceArtistCount();

    const data = {
        labels: genreCounts.map(count => count.year.toString()),
        datasets: [
            {
                label: 'Hip Hop Songs',
                data: genreCounts.map(count => count.hipHop),
                borderColor: '#38bdf8', // sky-400
                backgroundColor: 'rgba(56, 189, 248, 0.5)',
                tension: 0.3,
            },
            {
                label: 'Indie Songs',
                data: genreCounts.map(count => count.indie),
                borderColor: '#f472b6', // pink-400
                backgroundColor: 'rgba(244, 114, 182, 0.5)',
                tension: 0.3,
            },
        ],
    };

    const options = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top' as const,
                labels: {
                    color: '#e2e8f0' // slate-200
                }
            },
            title: {
                display: false
            }
        },
        scales: {
            y: {
                min: 0,
                max: 10,
                ticks: {
                    stepSize: 1,
                    color: '#e2e8f0' // slate-200
                },
                grid: {
                    color: 'rgba(226, 232, 240, 0.1)' // slate-200 with opacity
                }
            },
            x: {
                ticks: {
                    color: '#e2e8f0' // slate-200
                },
                grid: {
                    color: 'rgba(226, 232, 240, 0.1)' // slate-200 with opacity
                }
            }
        }
    };

    const artistGroups = hallOfFameArtists.reduce<Record<number, typeof hallOfFameArtists>>((groups, artist) => {
        const count = artist.appearances.length;
        (groups[count] ??= []).push(artist);
        return groups;
    }, {});
    const artistSlides = Object.entries(artistGroups)
        .sort(([a], [b]) => Number(b) - Number(a))
        .flatMap(([count, artists]) => {
            const chunks: typeof artists[] = [];
            for (let index = 0; index < artists.length; index += 4) {
                chunks.push(artists.slice(index, index + 4));
            }
            return chunks.map((slideArtists, slideIndex) => ({
                appearanceCount: Number(count),
                artists: slideArtists,
                slideIndex,
                slideCount: chunks.length,
            }));
        });
    const activeArtistSlide = artistSlides[hallOfFameSlideIndex];

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
            <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
                <Link
                    to="/"
                    className="inline-flex items-center text-sm text-slate-200 hover:opacity-75"
                >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Years
                </Link>

                <div className="mt-8 prose prose-invert prose-slate max-w-none">
                    <h1 className="flex items-center gap-3">
                        Musical Insights
                        <TrendingUp className="h-8 w-8" />
                    </h1>

                    <p>
                        As each year I compiled my top 10 favorite songs, I had to try and look deeper into the data. Looking back reveals interesting patterns in how my musical taste has evolved and changed over time. Here are some of the interesting patterns I found.
                    </p>

                    <section className="mt-8 rounded-lg bg-slate-800/50 p-6" aria-labelledby="hall-of-fame-heading">
                        <h2 id="hall-of-fame-heading" className="mt-0 flex items-center gap-2 text-slate-100">
                            <Trophy className="h-6 w-6 text-amber-300" />
                            Artist Hall of Fame
                        </h2>
                        <p className="mt-2 text-slate-300">
                            Artists are grouped by appearances and ranked by their average placement within each group.
                        </p>

                        <div className="mt-6">
                            {activeArtistSlide && (
                                <div aria-live="polite">
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-600 pb-2">
                                        <h3 className="m-0 text-lg font-semibold text-slate-100">
                                            {activeArtistSlide.appearanceCount} appearances
                                            {activeArtistSlide.slideCount > 1 && ` · part ${activeArtistSlide.slideIndex + 1}`}
                                        </h3>
                                        <span className="text-sm text-slate-400">
                                            Slide {hallOfFameSlideIndex + 1} of {artistSlides.length}
                                        </span>
                                    </div>

                                    <div className="grid gap-3 sm:grid-cols-2">
                                        {activeArtistSlide.artists.map(artist => (
                                            <article key={artist.artist} className="rounded-md bg-slate-900/50 p-4">
                                                <div className="flex items-center gap-3">
                                                    {artistImageUrls[artist.artist] ? (
                                                        <img
                                                            src={artistImageUrls[artist.artist]}
                                                            alt={`${artist.artist} thumbnail`}
                                                            className="h-16 w-16 shrink-0 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div
                                                            className="h-16 w-16 shrink-0 rounded-full border-2 border-dashed border-slate-600 bg-slate-800"
                                                            role="img"
                                                            aria-label={`Thumbnail placeholder for ${artist.artist}`}
                                                            title="Artist thumbnail placeholder"
                                                        />
                                                    )}
                                                    <div className="min-w-0">
                                                        <h4 className="m-0 text-base font-semibold text-white">{artist.artist}</h4>
                                                        <span className="text-sm text-slate-400">
                                                            Average rank {artist.averageRank.toFixed(1)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="mt-3 space-y-1 text-sm text-slate-300">
                                                    {artist.appearances
                                                        .slice()
                                                        .sort((a, b) => a.year - b.year)
                                                        .map(appearance => (
                                                            <div key={`${appearance.year}-${appearance.rank}-${appearance.song}`}>
                                                                <span className="font-medium text-slate-100">{appearance.year} — #{appearance.rank}</span>
                                                                <span> — {appearance.song}</span>
                                                            </div>
                                                        ))}
                                                </div>
                                            </article>
                                        ))}
                                    </div>

                                    <div className="mt-5 flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => setHallOfFameSlideIndex(index => Math.max(0, index - 1))}
                                            disabled={hallOfFameSlideIndex === 0}
                                            className="inline-flex items-center gap-1 rounded-md bg-slate-700 px-3 py-2 text-sm text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                                            aria-label="Previous Hall of Fame slide"
                                        >
                                            <ChevronLeft className="h-4 w-4" /> Previous
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setHallOfFameSlideIndex(index => Math.min(artistSlides.length - 1, index + 1))}
                                            disabled={hallOfFameSlideIndex >= artistSlides.length - 1}
                                            className="inline-flex items-center gap-1 rounded-md bg-slate-700 px-3 py-2 text-sm text-white transition hover:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                                            aria-label="Next Hall of Fame slide"
                                        >
                                            Next <ChevronRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            )}
                            <p className="mt-5 text-sm text-slate-400">
                                {singleAppearanceArtistCount} artists for the rest of them (one appearance each).
                            </p>
                        </div>
                    </section>

                    <h2>Artist Frequency</h2>
                    <p>
                        Looking at the most frequently appearing artists reveals an interesting pattern - while Joji,
                        Drake, and Kanye West emerge as the top three most featured artists, they represent a small
                        minority in an otherwise incredibly diverse collection. The fact that only a select few artists
                        appear more than once, with the vast majority appearing just once, demonstrates a commitment
                        to exploring different voices and styles rather than repeatedly returning to the same artists.
                        <br />
                        <span className="text-sm text-slate-400 italic">*This is also a testament that while my favorite artists include Frank Ocean and Kendrick Lamar, they don't release enough music to be featured consistently.</span>
                    </p>

                    <div className="flex items-center justify-center gap-4 my-8">
                        <div className="h-px bg-slate-600 flex-1" />
                        <Headphones className="w-5 h-5 text-slate-400" />
                        <div className="h-px bg-slate-600 flex-1" />
                    </div>

                    <div className="mt-8 p-6 bg-slate-800/50 rounded-lg">
                        <Line options={options} data={data} />
                    </div>

                    <h2>Genre Evolution</h2>
                    <p>
                        The data reveals a fascinating transformation in musical preferences over the years.
                        Starting with a strong foundation in hip-hop during the late 2010s, there's been a
                        gradual shift towards indie music, particularly indie rock and folk, in recent years.
                        This trend could indicate a return to my musical roots of Hard Rock and Britpop from the highschool years.
                        It could also indicate of a general trend in the music industry where in the late 2010s Hip Hop ruled the charts, while Pop takes back over in recent years.
                    </p>

                </div>
            </div>
        </div>
    );
}

export default InsightsPage;
