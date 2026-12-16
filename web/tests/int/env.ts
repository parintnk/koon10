// Runs before every int test file's imports: anything that loads @payload-config sees the test DB.
import 'dotenv/config'

if (!process.env.DATABASE_URL_TEST?.match(/_test(\?|$)/)) throw new Error('DATABASE_URL_TEST must point at a *_test database')
process.env.DATABASE_URL = process.env.DATABASE_URL_TEST
