import { error } from "console"
import "dotenv/config"
import { type } from "os"

type CONFIG = {
    readonly MONGO_URI: string
}
if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined")
}
export const Config: CONFIG = {
    MONGO_URI: process.env.MONGO_URI || 'null'
}