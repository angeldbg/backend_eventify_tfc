import dotenv from 'dotenv';
import mongoose from 'mongoose';

import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import Event from '../models/Event.js';
import Song from '../models/Song.js';
import { DEFAULT_ARTIST_IMAGE, DEFAULT_EVENT_IMAGE } from '../utils/defaults.js';

dotenv.config();

const EVENT_TIMES = ['18:00', '19:00', '20:00', '21:00', '22:00'];
const VENUES = [
    { venue: 'WiZink Center', city: 'Madrid', country: 'Espana' },
    { venue: 'Palau Sant Jordi', city: 'Barcelona', country: 'Espana' },
    { venue: 'Bizkaia Arena', city: 'Bilbao', country: 'Espana' },
    { venue: 'Marenostrum Fuengirola', city: 'Malaga', country: 'Espana' },
    { venue: 'Ciudad de las Artes', city: 'Valencia', country: 'Espana' }
];

// Bloque 1 curado manualmente: 10 artistas x 10 canciones con watch URL fijo.
const CATALOG_BLOCK = [
    {
        name: 'Taylor Swift',
        genre: 'Pop',
        bio: 'Taylor Swift incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Blank Space', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=e-ORhEE9VVg' },
                { title: 'Shake It Off', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=nfWlot6h_JM' },
                { title: 'You Belong With Me', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=VuNIsY6JdUw' },
                { title: 'Bad Blood ft. Kendrick Lamar', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=QcIy9NiNbmo' },
                { title: 'Look What You Made Me Do', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=3tmd-ClpJxA' },
                { title: 'Wildest Dreams', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=IdneKLhsWOQ' },
                { title: 'Style', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=-CmadmM5cOk' },
                { title: 'We Are Never Ever Getting Back Together', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=WA4iX5D9Z64' },
                { title: 'Love Story', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=8xg3vE8Ie_E' },
                { title: 'I Don’t Wanna Live Forever (Fifty Shades Darker)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=7F37r50VUTQ' }
            ]
        }
    },
    {
        name: 'Ed Sheeran',
        genre: 'Pop',
        bio: 'Ed Sheeran incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Shape of You (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=JGwWNGJdvx8' },
                { title: 'Perfect (Official Music Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=2Vv-BfVoq4g' },
                { title: 'Thinking Out Loud (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=lp-EO5I60KA' },
                { title: 'Photograph (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=nSDgHBxUbVQ' },
                { title: 'Shape Of You [Official Lyric Video]', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=_dK2tDK9grQ' },
                { title: 'Bad Habits [Official Video]', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=orJSJGHjBLI' },
                { title: 'Give Me Love (Official Music Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=FOjdXSrtUxA' },
                { title: "I Don't Care [Official Music Video]", duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=y83x7MgzWOA' },
                { title: 'Galway Girl [Official Music Video]', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=87gWaABqGYs' },
                { title: 'Castle On The Hill [Official Music Video]', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=K0ibBPhiaG0' }
            ]
        }
    },
    {
        name: 'Bruno Mars',
        genre: 'Pop',
        bio: 'Bruno Mars incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Uptown Funk (Official Video) ft. Bruno Mars', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=OPf0YbXqDm0' },
                { title: 'The Lazy Song (Official Music Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=fLexgOxsZu0' },
                { title: 'That’s What I Like [Official Music Video]', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=PMivT7MJ41M' },
                { title: 'Just The Way You Are (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=LjhCEhWiKXk' },
                { title: '24K Magic (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=UqyT8IEBkvY' },
                { title: 'When I Was Your Man (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=ekzHIouo8Q4' },
                { title: 'Grenade (Official Music Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=SR6iYWJxHqs' },
                { title: 'Locked Out Of Heaven (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=e-fA-gBCkj0' },
                { title: 'It Will Rain (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=W-w3WfgpcGg' },
                { title: 'Mirror ft. Bruno Mars (Official Music Video) ft. Bruno Mars', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=OZLUa8JUR18' }
            ]
        }
    },
    {
        name: 'Adele',
        genre: 'Pop',
        bio: 'Adele incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Hello (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=YQHsXMglC9A' },
                { title: 'Rolling in the Deep (Official Music Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=rYEDA3JcQqw' },
                { title: 'Someone Like You (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=hLQl3WQQoQ0' },
                { title: 'Send My Love (To Your New Lover)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=fk4BbF7B29w' },
                { title: 'Set Fire To The Rain (Live at The Royal Albert Hall)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=Ri7-vnrJD3k' },
                { title: 'Skyfall (Official Lyric Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=DeumyOzKqgI' },
                { title: 'When We Were Young (Live at The Church Studios)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=DDWKuo3gXMQ' },
                { title: 'Easy On Me (Official Lyric Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=X-yIEMduRXk' },
                { title: 'Easy On Me (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=U3ASj1L6_sY' },
                { title: 'Chasing Pavements (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=08DjMT-qR9g' }
            ]
        }
    },
    {
        name: 'Imagine Dragons',
        genre: 'Alternative',
        bio: 'Imagine Dragons incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Believer (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=7wtfhZwyrcc' },
                { title: 'Thunder', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=fKopy74weus' },
                { title: 'Radioactive', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=ktvTqknDobU' },
                { title: 'Demons (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=mWRsgZuwf_8' },
                { title: 'Whatever It Takes (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=gOsM-DYAEhY' },
                { title: 'Sucker for Pain', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=-59jGD4WrmE' },
                { title: 'Natural', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=0I647GU3Jsc' },
                { title: 'Bad Liar', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=I-QfPUz1es8' },
                { title: "It's Time (Official Music Video)", duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=sENM2wA_FTg' },
                { title: 'Enemy (from the series Arcane League of Legends)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=D9G1VOjN_84' }
            ]
        }
    },
    {
        name: 'The Weeknd',
        genre: 'R&B',
        bio: 'The Weeknd incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Starboy ft. Daft Punk (Official Video) ft. Daft Punk', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=34Na4j8AVgA' },
                { title: 'The Hills', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=yzTuBuRdAyA' },
                { title: 'Save Your Tears (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=XXYlFuWEuKI' },
                { title: "Can't Feel My Face (Official Video)", duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=KEI4qSrkPAs' },
                { title: 'I Feel It Coming ft. Daft Punk (Official Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=qFLhGq0060w' },
                { title: 'Call Out My Name (Official Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=M4ZoCHID9GI' },
                { title: 'Blinding Lights (Official Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=4NRXx6U8ABQ' },
                { title: 'Low Life (Official Music Video) ft. The Weeknd', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=K_9tX4eHztY' },
                { title: 'Love Me Harder', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=g5qU7p7yOY8' },
                { title: 'Blinding Lights (Official Audio)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=fHI8X4OXluQ' }
            ]
        }
    },
    {
        name: 'Dua Lipa',
        genre: 'Pop',
        bio: 'Dua Lipa incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'New Rules (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=k2qgadSvNyU' },
                { title: 'No Lie ft. Dua Lipa', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=GzU8KqOY8YA' },
                { title: 'Levitating Featuring DaBaby (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=TUVcZfQe-Kw' },
                { title: 'One Kiss (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=DkeiKbqa02g' },
                { title: 'IDGAF (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=Mgfe5tIwOj0' },
                { title: 'Scared To Be Lonely (Official Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=e2vBLd5Egnk' },
                { title: "Don't Start Now (Official Music Video)", duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=oygrmJFKYZY' },
                { title: 'Be The One (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=-rey3m8SWQI' },
                { title: 'Cold Heart (PNAU Remix) (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=qod03PVTLqk' },
                { title: 'Break My Heart (Official Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=Nj2U6rhnucI' }
            ]
        }
    },
    {
        name: 'Billie Eilish',
        genre: 'Alternative',
        bio: 'Billie Eilish incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'lovely', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=V1Pl8CzNzCw' },
                { title: 'bad guy', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=DyDfgMOUjCI' },
                { title: "when the party's over", duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=pbMwTqkKSps' },
                { title: 'BIRDS OF A FEATHER (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=V9PVRfjEBTI' },
                { title: 'Bellyache (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=gBRi6aZJGj4' },
                { title: 'ocean eyes (Official Music Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=viimfQi_pUw' },
                { title: 'everything i wanted', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=EgBJmlPo8Xw' },
                { title: 'bury a friend', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=HUHC9tYz8ik' },
                { title: 'Happier Than Ever (Official Music Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=5GJWxDKyk3A' },
                { title: 'idontwannabeyouanymore (Official Vertical Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=-tn2S3kJlyU' }
            ]
        }
    },
    {
        name: 'Post Malone',
        genre: 'Hip-Hop',
        bio: 'Post Malone incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Sunflower (Spider-Man: Into the Spider-Verse)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=ApXoWvfEYVU' },
                { title: 'Congratulations (Official Music Video) ft. Quavo', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=SC4xMk98Pdc' },
                { title: 'rockstar (Official Music Video) ft. 21 Savage', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=UceaB4D0jpo' },
                { title: 'Psycho (Official Music Video) ft. Ty Dolla $ign', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=au2n7VVGv_c' },
                { title: 'White Iverson', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=SLsTskih7_I' },
                { title: 'Circles', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=wXhTHyIgQ_U' },
                { title: 'Better Now', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=UYwF-jdcVjY' },
                { title: 'Go Flex (Official Music Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=tQjsAJhsSw8' },
                { title: '"Goodbyes" ft. Young Thug (Rated R) (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=ba7mB8oueCY' },
                { title: '"Wow." (Official Music Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=393C3pr2ioY' }
            ]
        }
    },
    {
        name: 'Coldplay',
        genre: 'Alternative',
        bio: 'Coldplay incluido en el catalogo base de Eventify.',
        image: null,
        album: {
            title: 'Top tracks',
            releaseDate: '2025-01-01',
            coverImage: null,
            songs: [
                { title: 'Something Just Like This (Official Lyric Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=FM7MFYoylVs' },
                { title: 'Hymn For The Weekend (Official Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=YykjpeuMNEk' },
                { title: 'Paradise (Official Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=1G4isv_Fylg' },
                { title: 'Adventure Of A Lifetime (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=QtXby3twMmI' },
                { title: 'The Scientist (Official 4K Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=RB-RcX5DS5A' },
                { title: 'Yellow (Official Video)', duration: 210, youtubeUrl: 'https://www.youtube.com/watch?v=yKNxeF4KMsY' },
                { title: 'A Sky Full Of Stars (Official Video)', duration: 222, youtubeUrl: 'https://www.youtube.com/watch?v=VPRjCeoBqrI' },
                { title: 'Viva La Vida (Official Video)', duration: 234, youtubeUrl: 'https://www.youtube.com/watch?v=dvgZkm1xWPE' },
                { title: 'Fix You (Official Video)', duration: 246, youtubeUrl: 'https://www.youtube.com/watch?v=k4V3Mo61fJM' },
                { title: 'Clocks (Official Video)', duration: 258, youtubeUrl: 'https://www.youtube.com/watch?v=d020hcWA_Wg' }
            ]
        }
    },
{
        "name": "Ariana Grande",
        "genre": "Pop",
        "bio": "Ariana Grande incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Side To Side (Official Video) ft. Nicki Minaj",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=SXiSVQZLje8"
                },
                {
                    "title": "Bang Bang ft. Ariana Grande, Nicki Minaj",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0HDdjwpPM3Y"
                },
                {
                    "title": "7 rings (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QYh6mYIJG2Y"
                },
                {
                    "title": "Problem ft. Iggy Azalea",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=iS1g8G_njx8"
                },
                {
                    "title": "no tears left to cry (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ffxKSjUwKdU"
                },
                {
                    "title": "Break Free (Official Video) ft. Zedd",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=L8eRzOYhLuw"
                },
                {
                    "title": "Into You (Official Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=1ekZEVeXwek"
                },
                {
                    "title": "Focus (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=lf_wVfwpfp8"
                },
                {
                    "title": "thank u, next (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=gl1aHhXnN1k"
                },
                {
                    "title": "Love Me Harder",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=g5qU7p7yOY8"
                }
            ]
        }
    },
    {
        "name": "Selena Gomez",
        "genre": "Pop",
        "bio": "Selena Gomez incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "We Don't Talk Anymore (feat. Selena Gomez) [Official Video]",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=3AtDnEC4zak"
                },
                {
                    "title": "Taki Taki ft. Selena Gomez, Ozuna, Cardi B (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ixkoVwKQaJg"
                },
                {
                    "title": "Calm Down (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=WcIcVapfqXw"
                },
                {
                    "title": "'Ice Cream (with Selena Gomez)' M/V",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=vRXZj0DzXIA"
                },
                {
                    "title": "The Heart Wants What It Wants (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ij_0p_6qTss"
                },
                {
                    "title": "Come & Get It",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=n-D1EB74Ckg"
                },
                {
                    "title": "Love You Like A Love Song",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=EgT_us6AsDg"
                },
                {
                    "title": "It Ain't Me (Audio)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=D5drYkLiLI8"
                },
                {
                    "title": "Wolves",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=cH4E_t3m3xM"
                },
                {
                    "title": "Kill Em With Kindness",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=HHP5MKgK0o8"
                }
            ]
        }
    },
    {
        "name": "Katy Perry",
        "genre": "Pop",
        "bio": "Katy Perry incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Roar",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=CevxZvSJLk8"
                },
                {
                    "title": "Dark Horse ft. Juicy J",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0KSOMA3QBU0"
                },
                {
                    "title": "Last Friday Night (T.G.I.F.) (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=KlyXNRrsk4A"
                },
                {
                    "title": "Firework (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QGJuMBdaqIw"
                },
                {
                    "title": "Bon Appétit (Official) ft. Migos",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=dPI-mRFEIH0"
                },
                {
                    "title": "Hot N Cold (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=kTHNpusq654"
                },
                {
                    "title": "The One That Got Away (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Ahha3Cqe_fk"
                },
                {
                    "title": "Wide Awake (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=k0BWlvnBmIE"
                },
                {
                    "title": "Part Of Me (Official)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=uuwfgXD8qV8"
                },
                {
                    "title": "California Gurls (Official Music Video) ft. Snoop Dogg",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=F57P9C4SAW4"
                }
            ]
        }
    },
    {
        "name": "Maroon 5",
        "genre": "Pop",
        "bio": "Maroon 5 incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Sugar (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=09R8_2nJtjg"
                },
                {
                    "title": "Girls Like You ft. Cardi B (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=aJOTlE1K90k"
                },
                {
                    "title": "One More Night (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=fwK7ggA3-bU"
                },
                {
                    "title": "Memories (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=SlPhMPnQ58k"
                },
                {
                    "title": "Locked Away (Official Video) ft. Adam Levine",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6GUm5g8SG4o"
                },
                {
                    "title": "Girls Like You ft. Cardi B (Volume 2) (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=cBVGlBWQzuc"
                },
                {
                    "title": "Gym Class Heroes: Stereo Hearts ft. Adam Levine [OFFICIAL VIDEO]",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=T3E9Wjbq44E"
                },
                {
                    "title": "Animals",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=qpgTC9MDx1o"
                },
                {
                    "title": "Payphone ft. Wiz Khalifa (Explicit) (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=KRaWnd3LJfs"
                },
                {
                    "title": "She Will Be Loved (Official Music Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=nIjVuRTm-dc"
                }
            ]
        }
    },
    {
        "name": "Justin Bieber",
        "genre": "Pop",
        "bio": "Justin Bieber incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Sorry (PURPOSE : The Movement)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=fRh_vgS2dFE"
                },
                {
                    "title": "Baby ft. Ludacris",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=kffacxfA7G4"
                },
                {
                    "title": "What Do You Mean?",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=DK_0jXPuIr0"
                },
                {
                    "title": "Let Me Love You ft. Justin Bieber",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=euCqAq6BRa4"
                },
                {
                    "title": "I'm The One ft. Justin Bieber, Quavo, Chance the Rapper, Lil Wayne",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=weeI1G46q0o"
                },
                {
                    "title": "Love Yourself (PURPOSE : The Movement)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=oyEuk8j8imI"
                },
                {
                    "title": "Never Say Never ft. Jaden",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=_Z5-P9v3F8w"
                },
                {
                    "title": "\"Where Are Ü Now\" with Justin Bieber (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=nntGTK2Fhb0"
                },
                {
                    "title": "Beauty And A Beat (Official Music Video) ft. Nicki Minaj",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Ys7-6_t7OEQ"
                },
                {
                    "title": "Let Me Love You [Lyric Video]",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=SMs0GnYze34"
                }
            ]
        }
    },
    {
        "name": "Rihanna",
        "genre": "R&B",
        "bio": "Rihanna incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Love The Way You Lie ft. Rihanna",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=uelHwf8o7_U"
                },
                {
                    "title": "This Is What You Came For (Official Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=kOkQ4T5WO9E"
                },
                {
                    "title": "Diamonds",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=lWA2pjMjpBs"
                },
                {
                    "title": "Work (Explicit) ft. Drake",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=HL1UzIK-flA"
                },
                {
                    "title": "Can't Remember to Forget You (Official Video) ft. Rihanna",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=o3mP3mJDL2k"
                },
                {
                    "title": "Wild Thoughts (Official Video) ft. Rihanna, Bryson Tiller",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=fyaI4-5849w"
                },
                {
                    "title": "Umbrella (Orange Version) (Official Music Video) ft. JAŸ-Z",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=CvBfHwUxHIk"
                },
                {
                    "title": "Stay ft. Mikky Ekko",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JF8BRvqGCNs"
                },
                {
                    "title": "We Found Love ft. Calvin Harris",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=tg00YEETFzg"
                },
                {
                    "title": "What's My Name? ft. Drake",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=U0CGsw6h60k"
                }
            ]
        }
    },
    {
        "name": "Lady Gaga",
        "genre": "Pop",
        "bio": "Lady Gaga incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Bad Romance (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=qrO4YZeyl0I"
                },
                {
                    "title": "Shallow (from A Star Is Born) (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=bo_efYhYU2A"
                },
                {
                    "title": "Poker Face (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=bESGLojNYSo"
                },
                {
                    "title": "Die With A Smile (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=kPa7bsKwL-c"
                },
                {
                    "title": "Shallow (From A Star Is Born/Live From The Oscars)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JPJjwHAIny4"
                },
                {
                    "title": "Always Remember Us This Way (from A Star Is Born) (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=5vheNbQlsyU"
                },
                {
                    "title": "Alejandro (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=niqrrmev4mA"
                },
                {
                    "title": "Judas (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=wagn8Wrmzuc"
                },
                {
                    "title": "I'll Never Love Again (from A Star Is Born) (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=52nfjRzIaj8"
                },
                {
                    "title": "Just Dance (Official Music Video) ft. Colby O'Donis",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=2Abk1jAONjw"
                }
            ]
        }
    },
    {
        "name": "Sam Smith",
        "genre": "Pop",
        "bio": "Sam Smith incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "I'm Not The Only One (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=nCkpzqqog4k"
                },
                {
                    "title": "Too Good At Goodbyes",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=J_ub7Etch2U"
                },
                {
                    "title": "La la la ft. Sam Smith (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=3O1_3zBUKM8"
                },
                {
                    "title": "Stay With Me (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=pB-5XG-DbAA"
                },
                {
                    "title": "Dancing With A Stranger (Official Music Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=av5JD1dfj_c"
                },
                {
                    "title": "Latch ft. Sam Smith",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=93ASUImTedo"
                },
                {
                    "title": "Lay Me Down (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=HaMq2nn5ac0"
                },
                {
                    "title": "Fire On Fire (From \"Watership Down\")",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=vk_xq1P7vIU"
                },
                {
                    "title": "How Do You Sleep? (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=PmYypVozQb4"
                },
                {
                    "title": "Promises (Official Lyric Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=dTQMd2I3drE"
                }
            ]
        }
    },
    {
        "name": "Shakira",
        "genre": "Latin",
        "bio": "Shakira incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Waka Waka (This Time for Africa) (The Official 2010 FIFA World Cup™ Song)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=pRpeEdMmmQ0"
                },
                {
                    "title": "Chantaje (Official Video) ft. Maluma",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6Mgqbai3fKo"
                },
                {
                    "title": "La Bicicleta",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=-UV0QGLmYys"
                },
                {
                    "title": "Hips Don't Lie (featuring Wyclef Jean) (Official 4K Video) ft. Wyclef Jean",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=DUT5rEU6pqM"
                },
                {
                    "title": "TQG (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=jZGpkLElSu8"
                },
                {
                    "title": "Can't Remember to Forget You (Official Video) ft. Rihanna",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=o3mP3mJDL2k"
                },
                {
                    "title": "La La La (Brazil 2014) ft. Carlinhos Brown",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=7-7knsP2n5w"
                },
                {
                    "title": "Perro Fiel (Official Video) ft. Nicky Jam",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=SHq2qrFUlGY"
                },
                {
                    "title": "Waka Waka (Esto es Africa) (Cancion Oficial de la Copa Mundial de la FIFA� Sudafrica 2010)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=dzsuE5ugxf4"
                },
                {
                    "title": "Me Enamoré (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=sPTn0QEhxds"
                }
            ]
        }
    },
    {
        "name": "One Direction",
        "genre": "Pop",
        "bio": "One Direction incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "What Makes You Beautiful (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QJO3ROT-A4E"
                },
                {
                    "title": "Night Changes",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=syFZfO_wfMQ"
                },
                {
                    "title": "Drag Me Down (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Jwgf3wmiA04"
                },
                {
                    "title": "Story of My Life",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=W-TE_Ys4iwM"
                },
                {
                    "title": "One Thing",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Y1xs_xPb46M"
                },
                {
                    "title": "Best Song Ever",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=o_v9MY_FMcw"
                },
                {
                    "title": "Live While We're Young",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=AbPED9bisSc"
                },
                {
                    "title": "You & I",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=_kqQDCxRCzM"
                },
                {
                    "title": "Perfect (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Ho32Oh6b4jc"
                },
                {
                    "title": "Kiss You (Official)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=T4cdfRohhcg"
                }
            ]
        }
    },
{
        "name": "Eminem",
        "genre": "Hip-Hop",
        "bio": "Eminem incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Love The Way You Lie ft. Rihanna",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=uelHwf8o7_U"
                },
                {
                    "title": "Without Me (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=YVkUvmDQ3HY"
                },
                {
                    "title": "Not Afraid",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=j5-yKhDd64s"
                },
                {
                    "title": "Smack That (Official Music Video) ft. Eminem",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=bKDdT_nyP54"
                },
                {
                    "title": "Rap God (Explicit)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=XbGs_qK2PQA"
                },
                {
                    "title": "Mockingbird [Official Music Video]",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=S9bCLPwzSC0"
                },
                {
                    "title": "The Real Slim Shady (Official Video - Clean Version)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=eJO5HU_7_1w"
                },
                {
                    "title": "When I'm Gone (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=1wYNFfgrXTI"
                },
                {
                    "title": "The Monster (Explicit) [Official Video]",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=EHkozMIXZ8w"
                },
                {
                    "title": "Venom",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=8CdcCD5V-d8"
                }
            ]
        }
    },
    {
        "name": "Drake",
        "genre": "Hip-Hop",
        "bio": "Drake incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Hotline Bling",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=uxpDa-c-4Mc"
                },
                {
                    "title": "God's Plan",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=xpVfcZ0ZcFM"
                },
                {
                    "title": "MÍA (Video Oficial)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=OSUxrSe5GbI"
                },
                {
                    "title": "SICKO MODE (Official Video) ft. Drake",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6ONRf7h3Mdk"
                },
                {
                    "title": "Laugh Now Cry Later (Official Music Video) ft. Lil Durk",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JFm7YDVlqnI"
                },
                {
                    "title": "Started From the Bottom",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=RubBzkZzpUA"
                },
                {
                    "title": "Take Care ft. Rihanna",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=-zzP29emgpg"
                },
                {
                    "title": "Nice For What",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=U9BwWKXjVaI"
                },
                {
                    "title": "Forever (Explicit Version) (Official Music Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=eDuRoPIOBjE"
                },
                {
                    "title": "Toosie Slide (Official Music Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=xWggTb45brM"
                }
            ]
        }
    },
    {
        "name": "Bad Bunny",
        "genre": "Urban",
        "bio": "Bad Bunny incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Mayores (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=GMFewiplIbw"
                },
                {
                    "title": "No Me Conoce (Remix)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=w2C6RhQBYlg"
                },
                {
                    "title": "Te Bote Remix (Video Oficial)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=9jI-z9QN6g8"
                },
                {
                    "title": "DÁKITI (Video Oficial)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=TmKh7lAwnBI"
                },
                {
                    "title": "I Like It [Official Music Video]",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=xTlNMmZKwpA"
                },
                {
                    "title": "MÍA (Video Oficial)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=OSUxrSe5GbI"
                },
                {
                    "title": "Tu No Vive Asi [Video oficial]",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=CUYrEiymUMY"
                },
                {
                    "title": "Bad Bunny, Ozuna, Farruko, Arcangel, Ñengo Flow",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=UWV41yEiGq0"
                },
                {
                    "title": "CALLAÍTA (Video Oficial)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=acEOASYioGY"
                },
                {
                    "title": "AMORFODA (Video Oficial)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=kLpH1nSLJSs"
                }
            ]
        }
    },
    {
        "name": "KAROL G",
        "genre": "Urban",
        "bio": "KAROL G incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "China (Video Oficial)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0VR3dfZf9Yg"
                },
                {
                    "title": "Secreto",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=gFZfwWZV074"
                },
                {
                    "title": "Tusa (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=tbneQDc2H3I"
                },
                {
                    "title": "TQG (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=jZGpkLElSu8"
                },
                {
                    "title": "BICHOTA (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QaXhVryxVBk"
                },
                {
                    "title": "Provenza (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ca48oMV59LU"
                },
                {
                    "title": "Si Antes Te Hubiera Conocido | Coke Studio",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QCZZwZQ4qNs"
                },
                {
                    "title": "Culpables (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=xfdG6vwIGGU"
                },
                {
                    "title": "EL MAKINON (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=2jYEz66J_J4"
                },
                {
                    "title": "Ahora Me Llama (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=4NNRy_Wz16k"
                }
            ]
        }
    },
    {
        "name": "Ozuna",
        "genre": "Urban",
        "bio": "Ozuna incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Criminal [Official Video]",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=VqEbCxg2bNI"
                },
                {
                    "title": "Taki Taki ft. Selena Gomez, Ozuna, Cardi B (Official Music Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ixkoVwKQaJg"
                },
                {
                    "title": "Te Bote Remix (Video Oficial)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=9jI-z9QN6g8"
                },
                {
                    "title": "China (Video Oficial)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0VR3dfZf9Yg"
                },
                {
                    "title": "El Farsante (Remix) (Video Oficial)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=wfWkmURBNv8"
                },
                {
                    "title": "Se Preparó (Video Oficial) | Odisea",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=KWGrPNqz4uc"
                },
                {
                    "title": "Escápate Conmigo (Official Video) ft. Ozuna",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=3X9wEwulYhk"
                },
                {
                    "title": "Ahora Dice (Official Video) ft. J. Balvin, Ozuna, Arcángel",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=c73Cu3TQnlg"
                },
                {
                    "title": "Bad Bunny, Ozuna, Farruko, Arcangel, Ñengo Flow",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=UWV41yEiGq0"
                },
                {
                    "title": "Adicto (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=58u-zkDLNPg"
                }
            ]
        }
    },
    {
        "name": "J Balvin",
        "genre": "Urban",
        "bio": "J Balvin incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Mi Gente (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=wnJ6LuUFpMo"
                },
                {
                    "title": "No Me Conoce (Remix)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=w2C6RhQBYlg"
                },
                {
                    "title": "Nicky Jam x J. Balvin | Video Oficial  (Prod. Afro Bros & Jeon)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=_I_D_8Z4sJE"
                },
                {
                    "title": "China (Video Oficial)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0VR3dfZf9Yg"
                },
                {
                    "title": "Con Altura (Official Video) ft. El Guincho",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=p7bfOZek9t4"
                },
                {
                    "title": "Ay Vamos (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=TapXs54Ah3E"
                },
                {
                    "title": "I Like It [Official Music Video]",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=xTlNMmZKwpA"
                },
                {
                    "title": "Ahora Dice (Official Video) ft. J. Balvin, Ozuna, Arcángel",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=c73Cu3TQnlg"
                },
                {
                    "title": "Otra Vez (Video Oficial)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6R5i6wQCOCQ"
                },
                {
                    "title": "Safari ft. Pharrell Williams, BIA, Sky (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JWESLtAKKlU"
                }
            ]
        }
    },
    {
        "name": "Travis Scott",
        "genre": "Hip-Hop",
        "bio": "Travis Scott incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "SICKO MODE (Official Video) ft. Drake",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6ONRf7h3Mdk"
                },
                {
                    "title": "goosebumps (Official Video) ft. Kendrick Lamar",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Dst9gZkq1a8"
                },
                {
                    "title": "HIGHEST IN THE ROOM (Official Music Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=tfSS1e3kYeo"
                },
                {
                    "title": "BUTTERFLY EFFECT (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=_EyZUTDAH0U"
                },
                {
                    "title": "Antidote (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=KnZ8h3MRuYg"
                },
                {
                    "title": "ZEZE (feat. Travis Scott & Offset) [Official Audio]",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=mjaayCARwro"
                },
                {
                    "title": "SICKO MODE (Audio)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=d-JBBNg8YKs"
                },
                {
                    "title": "Hot ft. Gunna & Travis Scott [Official Music Video]",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=leJNDpm_G10"
                },
                {
                    "title": "Sky Walker (Official Video) ft. Travis Scott",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=76O3w4pt0CA"
                },
                {
                    "title": "FE!N ft. Playboi Carti",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=B9synWjqBn8"
                }
            ]
        }
    },
    {
        "name": "Kendrick Lamar",
        "genre": "Hip-Hop",
        "bio": "Kendrick Lamar incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "Bad Blood ft. Kendrick Lamar",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=QcIy9NiNbmo"
                },
                {
                    "title": "goosebumps (Official Video) ft. Kendrick Lamar",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Dst9gZkq1a8"
                },
                {
                    "title": "HUMBLE.",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=tvTRZJ-4EyI"
                },
                {
                    "title": "All The Stars",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JQbjS0_ZfJ0"
                },
                {
                    "title": "Not Like Us",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=H58vbez_m4E"
                },
                {
                    "title": "F**kin' Problems ft. Drake, 2 Chainz, Kendrick Lamar",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=liZm1im2erU"
                },
                {
                    "title": "Pray For Me (Official Lyric Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=XR7Ev14vUh8"
                },
                {
                    "title": "DNA.",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=NLZRYQMLDW4"
                },
                {
                    "title": "Swimming Pools (Drank)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=B5YNiCfWC3A"
                },
                {
                    "title": "Bitch, Don't Kill My Vibe (Explicit)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=GF8aaTu2kg0"
                }
            ]
        }
    },
    {
        "name": "SZA",
        "genre": "R&B",
        "bio": "SZA incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "What Lovers Do ft. SZA (Official Music Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=5Wiio4KoGe8"
                },
                {
                    "title": "All The Stars",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=JQbjS0_ZfJ0"
                },
                {
                    "title": "Kiss Me More (Official Video) ft. SZA",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0EVVKs6DQLo"
                },
                {
                    "title": "Snooze (Audio)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Sv5yCzPCkv8"
                },
                {
                    "title": "The Weekend (Official Audio)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=PALMMqZLAQk"
                },
                {
                    "title": "Hit Different (Official Video) ft. Ty Dolla $ign",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=qJlMkMtK7-8"
                },
                {
                    "title": "Kill Bill (Official Audio)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=SQnc1QibapQ"
                },
                {
                    "title": "Broken Clocks (Official Audio)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=0Exxu8lsGYE"
                },
                {
                    "title": "Snooze (Official Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=LDY_XyxBu8A"
                },
                {
                    "title": "Kill Bill (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=MSRcC626prw"
                }
            ]
        }
    },
    {
        "name": "Olivia Rodrigo",
        "genre": "Pop",
        "bio": "Olivia Rodrigo incluido en el catalogo base de Eventify.",
        "image": null,
        "album": {
            "title": "Top tracks",
            "releaseDate": "2025-01-01",
            "coverImage": null,
            "songs": [
                {
                    "title": "drivers license (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ZmDBbnmKpqQ"
                },
                {
                    "title": "deja vu (Official Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=cii6ruuycQA"
                },
                {
                    "title": "good 4 u (Official Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=gNi_6U5Pm_o"
                },
                {
                    "title": "happier (Lyric Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=ZQFmRXgeR-s"
                },
                {
                    "title": "traitor (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=CRrf3h9vhp8"
                },
                {
                    "title": "vampire (Official Video)",
                    "duration": 210,
                    "youtubeUrl": "https://www.youtube.com/watch?v=RlPNh_PBZb4"
                },
                {
                    "title": "traitor (Lyric Video)",
                    "duration": 222,
                    "youtubeUrl": "https://www.youtube.com/watch?v=6tsu2oeZJgo"
                },
                {
                    "title": "jealousy, jealousy (Lyric Video)",
                    "duration": 234,
                    "youtubeUrl": "https://www.youtube.com/watch?v=Z-9gQjUZMm0"
                },
                {
                    "title": "favorite crime (Lyric Video)",
                    "duration": 246,
                    "youtubeUrl": "https://www.youtube.com/watch?v=AyX_LL9nWSE"
                },
                {
                    "title": "brutal (Official Video)",
                    "duration": 258,
                    "youtubeUrl": "https://www.youtube.com/watch?v=OGUy2UmRxJ0"
                }
            ]
        }
    }
];

const buildFutureDate = (offsetIndex) => {
    const base = new Date();
    base.setHours(0, 0, 0, 0);
    base.setDate(base.getDate() + (14 + (offsetIndex * 3)));
    return base;
};

const upsertArtist = async (artistData) => {
    return Artist.findOneAndUpdate(
        { name: artistData.name },
        {
            name: artistData.name,
            genre: artistData.genre,
            bio: artistData.bio,
            image: artistData.image || DEFAULT_ARTIST_IMAGE
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
};

const upsertAlbum = async (artist, artistData) => {
    const albumData = artistData.album;
    return Album.findOneAndUpdate(
        { artist: artist._id, title: albumData.title },
        {
            artist: artist._id,
            title: albumData.title,
            coverImage: albumData.coverImage || artist.image || DEFAULT_ARTIST_IMAGE,
            releaseDate: albumData.releaseDate ? new Date(albumData.releaseDate) : undefined
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
};

const upsertSongs = async (artist, album, songs) => {
    let insertedSongs = 0;

    for (const songData of songs) {
        const existingSong = await Song.findOne({ artist: artist._id, album: album._id, title: songData.title });

        if (existingSong) {
            existingSong.duration = songData.duration;
            existingSong.youtubeUrl = songData.youtubeUrl;
            await existingSong.save();
            continue;
        }

        await Song.create({
            title: songData.title,
            album: album._id,
            artist: artist._id,
            duration: songData.duration,
            youtubeUrl: songData.youtubeUrl
        });

        insertedSongs += 1;
    }

    return insertedSongs;
};

const upsertEvent = async (artist, artistData, index) => {
    const existingEvent = await Event.findOne({
        artist: artist._id,
        title: `${artistData.name} en directo`
    }).select('_id');

    if (existingEvent) return false;

    const venueData = VENUES[index % VENUES.length];
    const eventDate = buildFutureDate(index);
    const capacity = 1500 + ((index % 10) * 250);

    await Event.create({
        artist: artist._id,
        title: `${artistData.name} en directo`,
        date: eventDate,
        time: EVENT_TIMES[index % EVENT_TIMES.length],
        venue: venueData.venue,
        city: venueData.city,
        country: venueData.country,
        capacity,
        availableTickets: capacity,
        price: 25 + ((index % 12) * 5),
        tour: 'Eventify Live Tour',
        image: artist.image || DEFAULT_EVENT_IMAGE
    });

    return true;
};

const run = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('[seed:block1] connected to MongoDB');

        let artistsProcessed = 0;
        let songsInserted = 0;
        let eventsCreated = 0;

        for (let index = 0; index < CATALOG_BLOCK.length; index += 1) {
            const artistData = CATALOG_BLOCK[index];

            const artist = await upsertArtist(artistData);
            const album = await upsertAlbum(artist, artistData);
            const insertedSongs = await upsertSongs(artist, album, artistData.album.songs);
            const eventCreated = await upsertEvent(artist, artistData, index);

            artistsProcessed += 1;
            songsInserted += insertedSongs;
            if (eventCreated) eventsCreated += 1;

            console.log(`[seed:block1] ${artistsProcessed}/${CATALOG_BLOCK.length} artist="${artistData.name}" songsInserted=${insertedSongs} eventCreated=${eventCreated}`);
        }

        console.log('[seed:block1] finished');
        console.log(`[seed:block1] artistsProcessed=${artistsProcessed}`);
        console.log(`[seed:block1] songsInserted=${songsInserted}`);
        console.log(`[seed:block1] eventsCreated=${eventsCreated}`);
    } catch (error) {
        console.error('[seed:block1] error:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
};

run();
