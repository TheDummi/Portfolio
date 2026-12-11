/** @format */

import 'server-only';

import {
	calculateOverallScore,
	type CoverMotif,
	type GameEntry,
	type GameScores,
	type GameStatus,
} from '@/data/games';
import mongoose, { Schema, type Model } from 'mongoose';

export interface GameDoc {
	slug: string;
	title: string;
	studio: string;
	releaseYear: number;
	playedDate: string;
	playedLabel: string;
	platform: string;
	status: GameStatus;
	scores: GameScores;
	rating: number;
	verdict?: string;
	hours: number;
	accent: string;
	secondaryAccent: string;
	motif: CoverMotif;
	coverImage?: string;
	backgroundImage?: string;
	oneLiner: string;
	vibeTags: string[];
	soundtrackPick: string;
	review: string[];
	standoutMoments: string[];
	createdAt?: Date;
	updatedAt?: Date;
}

const NullableScoreField = {
	type: Number,
	default: null,
	min: 0,
	max: 10,
};

const GameScoresSchema = new Schema<GameScores>(
	{
		story: NullableScoreField,
		music: NullableScoreField,
		gameplay: NullableScoreField,
		mechanics: NullableScoreField,
		lore: NullableScoreField,
		immersion: NullableScoreField,
		pacing: NullableScoreField,
		replayability: NullableScoreField,
	},
	{ _id: false },
);

const GameSchema = new Schema<GameDoc>(
	{
		slug: {
			type: String,
			required: true,
			unique: true,
			trim: true,
			lowercase: true,
			index: true,
		},
		title: { type: String, required: true, trim: true },
		studio: { type: String, required: true, trim: true },
		releaseYear: { type: Number, required: true, min: 1970, max: 2100 },
		playedDate: { type: String, required: true, trim: true },
		playedLabel: { type: String, required: true, trim: true },
		platform: { type: String, required: true, trim: true, default: 'PC' },
		status: {
			type: String,
			required: true,
			enum: ['playing', 'finished', 'replaying', 'dropped'],
			default: 'finished',
		},
		scores: { type: GameScoresSchema, required: true },
		rating: { type: Number, required: true, min: 0, max: 10 },
		verdict: { type: String, trim: true, default: '' },
		hours: { type: Number, required: true, min: 0, default: 0 },
		accent: { type: String, required: true, trim: true, default: '#f22c46' },
		secondaryAccent: {
			type: String,
			required: true,
			trim: true,
			default: '#1f2433',
		},
		motif: {
			type: String,
			required: true,
			enum: ['orbit', 'spire', 'laurel', 'mountain', 'ring', 'prism'],
			default: 'orbit',
		},
		coverImage: { type: String, trim: true, default: undefined },
		backgroundImage: { type: String, trim: true, default: undefined },
		oneLiner: { type: String, trim: true, default: '' },
		vibeTags: { type: [String], default: [] },
		soundtrackPick: { type: String, trim: true, default: '' },
		review: { type: [String], default: [] },
		standoutMoments: { type: [String], default: [] },
	},
	{
		timestamps: true,
		collection: 'games',
	},
);

// Always derive overall `rating` from the 6 graded section scores before saving
GameSchema.pre('validate', function () {
	if (this.scores) {
		this.rating = calculateOverallScore({
			story: this.scores.story ?? null,
			music: this.scores.music ?? null,
			gameplay: this.scores.gameplay ?? null,
			mechanics: this.scores.mechanics ?? null,
			lore: this.scores.lore ?? null,
			immersion: this.scores.immersion ?? null,
			pacing: this.scores.pacing ?? null,
			replayability: this.scores.replayability ?? null,
		});
	}
});

if (process.env.NODE_ENV !== 'production' && mongoose.models.Game) {
	mongoose.deleteModel('Game');
}

export const GameModel: Model<GameDoc> =
	(mongoose.models.Game as Model<GameDoc> | undefined) ??
	mongoose.model<GameDoc>('Game', GameSchema);

export function serializeGameDoc(doc: GameDoc): GameEntry {
	const scores: GameScores = {
		story: doc.scores?.story ?? null,
		music: doc.scores?.music ?? null,
		gameplay: doc.scores?.gameplay ?? null,
		mechanics: doc.scores?.mechanics ?? null,
		lore: doc.scores?.lore ?? null,
		immersion: doc.scores?.immersion ?? null,
		pacing: doc.scores?.pacing ?? null,
		replayability: doc.scores?.replayability ?? null,
	};

	return {
		slug: doc.slug,
		title: doc.title,
		studio: doc.studio,
		releaseYear: doc.releaseYear,
		playedDate: doc.playedDate,
		playedLabel: doc.playedLabel,
		platform: doc.platform,
		status: doc.status,
		scores,
		rating: calculateOverallScore(scores),
		verdict: doc.verdict || undefined,
		hours: doc.hours,
		accent: doc.accent,
		secondaryAccent: doc.secondaryAccent,
		motif: doc.motif,
		coverImage: doc.coverImage || undefined,
		backgroundImage: doc.backgroundImage || undefined,
		oneLiner: doc.oneLiner ?? '',
		vibeTags: Array.isArray(doc.vibeTags) ? [...doc.vibeTags] : [],
		soundtrackPick: doc.soundtrackPick ?? '',
		review: Array.isArray(doc.review) ? [...doc.review] : [],
		standoutMoments: Array.isArray(doc.standoutMoments)
			? [...doc.standoutMoments]
			: [],
	};
}
