import { songsByYear } from './songs';
import { Year } from './years';

interface YearlyGenreCounts {
    year: Year;
    hipHop: number;
    indie: number;
}

const isHipHop = (genre: string): boolean => {
    const hipHopGenres = ['hip hop', 'rap', 'alternative hip hop', 'emo rap', 'gospel rap'];
    return hipHopGenres.some(g => genre.toLowerCase().includes(g));
};

const isIndie = (genre: string): boolean => {
    const indieGenres = ['indie', 'art pop'];
    return indieGenres.some(g => genre.toLowerCase().includes(g));
};

export const getGenreCounts = (): YearlyGenreCounts[] => {
    return Object.entries(songsByYear).map(([year, songs]) => ({
        year: parseInt(year) as Year,
        hipHop: songs.filter(song => isHipHop(song.genre)).length,
        indie: songs.filter(song => isIndie(song.genre)).length,
    })).sort((a, b) => a.year - b.year);
};

export interface ArtistAppearance {
    year: Year;
    rank: number;
    song: string;
}

export interface HallOfFameArtist {
    artist: string;
    appearances: ArtistAppearance[];
    averageRank: number;
}

export function getArtistAppearances(): HallOfFameArtist[] {
    const appearancesByArtist = new Map<string, ArtistAppearance[]>();

    Object.entries(songsByYear).forEach(([year, songs]) => {
        songs.forEach((song, index) => {
            // Keep the primary billing artist, matching the previous artist-count logic.
            const artist = song.artist.split('(')[0].trim();
            const appearances = appearancesByArtist.get(artist) ?? [];
            appearances.push({
                year: Number(year) as Year,
                rank: songs.length - index,
                song: song.title,
            });
            appearancesByArtist.set(artist, appearances);
        });
    });

    return Array.from(appearancesByArtist, ([artist, appearances]) => ({
        artist,
        appearances,
        averageRank: appearances.reduce((sum, appearance) => sum + appearance.rank, 0) / appearances.length,
    }))
        .filter(entry => entry.appearances.length > 1)
        .sort((a, b) => b.appearances.length - a.appearances.length
            || a.averageRank - b.averageRank
            || a.artist.localeCompare(b.artist));
}

export function getSingleAppearanceArtistCount(): number {
    const counts = new Map<string, number>();
    Object.values(songsByYear).flat().forEach(song => {
        const artist = song.artist.split('(')[0].trim();
        counts.set(artist, (counts.get(artist) ?? 0) + 1);
    });
    return Array.from(counts.values()).filter(count => count === 1).length;
}
