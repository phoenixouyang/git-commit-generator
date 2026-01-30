# Git Scribe

## Description

This application generates git commit messages based on your repository's `git diff` output. It feeds the output to an LLM model that generates git messages using the [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) standards.


It currently utilizes [Google's Gemini 2.0 flash experimental](https://openrouter.ai/google/gemini-2.0-flash-exp:free) model, but can be changed to whatever you like. This is a free model that works great for experimenting!

## Installation

1. Download the code to a your local computer and run `npm install`.

1. Create a `.env` file with a variable `OPENROUTER_API_KEY`, and add your own API key. You can create your own OpenRouter account [here](https://openrouter.ai/)!

1. Update the path variable to where your `.env` file is: `path: path.resolve(__dirname, '<your env filepath here>')`

1. Update the model that OpenRouter calls if you'd like:

```javascript
const response = await openai.chat.completions.create({
        model: 'google/gemini-2.0-flash-exp:free', // update this to your desired model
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
```

## Usage

1. In a git initialized repository, make some changes and make sure they are added with `git add -A` but **NOT YET COMMITED**.

1. Run the program using the command `node scribe.js [-y] [--creative]`. 
    - The `-y` flag enables the program to automatically commit with the generated message
    - The `--creative` flag enables a fun personality that causes the program to write your commit message using gen z slang! Try it out for fun :)  

![Command line output of git scribe](./example.png)

## Author

Phoenix Ouyang - [Github](https://github.com/phoenixouyang)