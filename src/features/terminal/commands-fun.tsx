import { line, pre, type TerminalCommand } from './command-helpers'
import { CommandLine } from './command-line'
import { CommandPre } from './command-pre'
import {
    ENV_OUTPUT,
    NEOFETCH_OUTPUT,
    TOP_OUTPUT,
} from './terminal-output.constants'

const VIM_ESCAPE_MESSAGE =
    "E37: no write since last change — just kidding, you're free."

export const funCommands: Record<string, TerminalCommand> = {
    ':q': {
        description: '',
        hidden: true,
        run: line(VIM_ESCAPE_MESSAGE),
    },
    ':q!': {
        description: '',
        hidden: true,
        run: line(VIM_ESCAPE_MESSAGE),
    },
    'cat': {
        description: '',
        hidden: true,
        run: args => {
            const target = args.trim().replace(/^\.\//, '')

            if (target === 'secret.txt') {
                return (
                    <CommandLine>
                        {
                            "you found it. now try 'rm -rf /' — what could go wrong?"
                        }
                    </CommandLine>
                )
            }

            if (target === '.env') {
                return <CommandPre>{ENV_OUTPUT}</CommandPre>
            }

            if (target === '.git' || target === '.git/') {
                return <CommandLine>{'cat: .git: Is a directory'}</CommandLine>
            }

            return (
                <CommandLine>{`cat: ${target || 'missing operand'}: no such file or directory`}</CommandLine>
            )
        },
    },
    'exit': {
        description: '',
        hidden: true,
        run: line('logout: there is no escape.'),
    },
    'git': {
        description: '',
        hidden: true,
        run: args => {
            const sub = args.trim().split(/\s+/)[0] ?? ''

            if (sub === 'status') {
                return (
                    <>
                        <CommandLine>{'on branch main'}</CommandLine>
                        <CommandLine>
                            {'nothing to commit, working tree clean.'}
                        </CommandLine>
                    </>
                )
            }

            if (sub === 'push') {
                return (
                    <CommandLine>
                        {'push to main? not on my watch.'}
                    </CommandLine>
                )
            }

            if (!sub) {
                return <CommandLine>{'usage: git <command>'}</CommandLine>
            }

            return (
                <CommandLine>{`git: '${sub}' is not a git command. but nice try.`}</CommandLine>
            )
        },
    },
    'htop': {
        description: '',
        hidden: true,
        run: pre(TOP_OUTPUT),
    },
    'man': {
        description: '',
        hidden: true,
        run: args =>
            args.trim() ? (
                <CommandLine>
                    {"what do I look like, documentation? try 'help'."}
                </CommandLine>
            ) : (
                <CommandLine>{'what manual page do you want?'}</CommandLine>
            ),
    },
    'neofetch': {
        description: '',
        hidden: true,
        run: pre(NEOFETCH_OUTPUT),
    },
    'ping': {
        description: '',
        hidden: true,
        run: args => (
            <CommandLine>{`PING ${args.trim() || 'localhost'}: pong. 0% packet loss, 100% vibes.`}</CommandLine>
        ),
    },
    'rm': {
        description: '',
        hidden: true,
        run: (args, ctx) => {
            if (args.startsWith('-rf')) {
                ctx.glitch()

                return (
                    <CommandLine>{'site deleted. just kidding.'}</CommandLine>
                )
            }

            return <CommandLine>{'rm: permission denied'}</CommandLine>
        },
    },
    'ssh': {
        description: '',
        hidden: true,
        run: line(
            "ssh: connection refused. this terminal doesn't go anywhere."
        ),
    },
    'sudo': {
        description: '',
        hidden: true,
        run: line("nice try. you're not root here."),
    },
    'top': {
        description: '',
        hidden: true,
        run: pre(TOP_OUTPUT),
    },
    'uname': {
        description: '',
        hidden: true,
        run: line('ilkerOS 1.0 (web) hermit/2.0'),
    },
    'vim': {
        description: '',
        hidden: true,
        run: line("you've entered vim. you can never leave. (hint: :q)"),
    },
}
