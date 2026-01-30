// require dependencies
const OpenAI = require('openai');
const readline = require('readline');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);
 
// set baseurl for openrouter
const baseURL = 'https://openrouter.ai/api/v1';

// set path to find .env file
const path = require('path');
require('dotenv').config({
    path: path.resolve(__dirname, '../../.env'),
    quiet: true
});

const { OPENROUTER_API_KEY } = process.env

// check for flags
const is_creative = process.argv.includes('--creative');
const auto_commit = process.argv.includes('-y');

// check for staged changes
async function getStagedChanges() {
    try {
            const { stdout } = await execAsync('git diff --staged');
            const diff = stdout.trim();
        if (!diff) {
            console.log('❌ No staged changes found.');
            process.exit(1);
        }
        return diff;
    } catch (e) {
        console.log('❌ Not a git repo.');
        process.exit(1);
    }
}

// commit changes using generated message
async function commitChanges(message) {
    try {
        const { stdout} = await execAsync(`git commit -m "${message}"`);
        console.log('Commit successfull!');
        console.log(stdout);
        return true;
    } catch (e) {
        console.log('❌ Commit failed.');
        return false;
    }
}

// prompt user to commit message and capture response
function askQuestion(query) {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
    });

    return new Promise(resolve => rl.question(query, ans => {
        rl.close();
        resolve(ans);
    }));
}

async function main() {
    console.log("Git Scribe - Developed by Phoenix Ouyang");
    console.log("----------------------------------------");

    // check for openrouter api key
    if (!OPENROUTER_AasPI_KEY) {
        console.error(`Missing API Key: OPENROUTER_API_KEY`);
        process.exit(1);
    }

    const stagedChanges = await getStagedChanges();

    const openai = new OpenAI({
        apiKey: OPENROUTER_API_KEY,
        baseURL
    });

    // apply changes for --creative flag
    let temp = 0.1;
    let prompt = "You are a git commit message generator. Analyze the following git diff and generate a specific commit message. Output ONLY the commit message using Conventional Commits standard format: type(optional scope): description (e.g., 'feat: add logging'). Types: feat, fix, docs, style, refactor. Output ONLY plain text commit message for use directly in: git commit -m 'your output'. No Markdown, no quotes, no explanations. Use all lowercase. Be specific: mention features changed."

    if (is_creative) {
        temp = 1.8;
        prompt = "You're a Gen Z developer who uses internet slang. Write a commit message using the following git commit. Use terms like 'no cap', 'fr fr', 'lowkey', 'highkey', 'bussin', 'slay', 'bet', 'vibe', etc. Output ONLY the commit message using Conventional Commits standard format: type(optional scope): description (e.g., 'style: button said slay and we listened') Types: feat, fix, docs, style, refactor. Output ONLY plain text commit message for use directly in: git commit -m 'your output'. No Markdown, no quotes, no explanations. Use all lowercase. Be specific: mention features changed."
    }

    const response = await openai.chat.completions.create({
        model: 'google/gemini-2.0-flash-exp:free',
        messages: [
            {
                role: 'system',
                content: prompt
            },
            {
                role: 'user',
                content: stagedChanges
            }
        ],
        temperature: temp,
    });

    const message = response.choices[0]?.message?.content;
    console.log(message);
}

main();