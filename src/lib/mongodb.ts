/** @format */

import 'server-only';

import mongoose, { type Mongoose } from 'mongoose';

interface MongooseCache {
	conn: Mongoose | null;
	promise: Promise<Mongoose> | null;
}

declare global {
	var __dummiMongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.__dummiMongooseCache ?? {
	conn: null,
	promise: null,
};

if (!globalThis.__dummiMongooseCache) {
	globalThis.__dummiMongooseCache = cached;
}

export async function connectToDatabase(): Promise<Mongoose> {
	const uri = process.env.MONGODB_URI;
	if (!uri) {
		throw new Error('MONGODB_URI is not defined in environment variables.');
	}

	if (cached.conn && mongoose.connection.readyState === 1) {
		return cached.conn;
	}

	if (!cached.promise) {
		const dbName = process.env.MONGODB_DB || 'portfolio';
		cached.promise = mongoose
			.connect(uri, {
				dbName,
				bufferCommands: false,
				maxPoolSize: 10,
				serverSelectionTimeoutMS: 8000,
			})
			.catch((err) => {
				cached.promise = null;
				throw err;
			});
	}

	cached.conn = await cached.promise;
	return cached.conn;
}
