import defaultTheme from 'tailwindcss/defaultTheme';

/** @type {import('tailwindcss').Config} */
export default {
    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.tsx',
    ],

    theme: {
        extend: {
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
            colors: {
                /*
                |--------------------------------------------------
                | Surface
                |--------------------------------------------------
                */
                surface: {
                    DEFAULT: '#141218',
                },
                onSurface: {
                    DEFAULT: '#E6E0E9',
                },
                surfaceContainer: {
                    DEFAULT: '#211F24',
                },
                surfaceContainerHigh: {
                    DEFAULT: '#2B292F',
                },
                surfaceContainerHighest: {
                    DEFAULT: '#36343A',
                },
                /*
                |--------------------------------------------------
                | Primary
                |--------------------------------------------------
                */
                primary: {
                    DEFAULT: '#CFBDFE',
                },
                onPrimary: {
                    DEFAULT: '#36265D',
                },
                primaryContainer: {
                    DEFAULT: '#4D3D75',
                },
                onPrimaryContainer: {
                    DEFAULT: '#E9DDFF',
                },
                /*
                |--------------------------------------------------
                | Secondary
                |--------------------------------------------------
                */
                secondary: {
                    DEFAULT: '#CCC2DB',
                },
                onSecondary: {
                    DEFAULT: '#332D41',
                },
                secondaryContainer: {
                    DEFAULT: '#4A4458',
                },
                onSecondaryContainer: {
                    DEFAULT: '#E8DEF8',
                },
                /*
                |--------------------------------------------------
                | Tertiary
                |--------------------------------------------------
                */
                tertiary: {
                    DEFAULT: '#EFB8C8',
                },
                onTertiary: {
                    DEFAULT: '#4A2532',
                },
                tertiaryContainer: {
                    DEFAULT: '#633B48',
                },
                onTertiaryContainer: {
                    DEFAULT: '#FFD9E3',
                },
                /*
                |--------------------------------------------------
                | Error
                |--------------------------------------------------
                */
                error: {
                    DEFAULT: '#FFB4AB',
                },
                onError: {
                    DEFAULT: '#690005',
                },
                errorContainer: {
                    DEFAULT: '#93000A',
                },
                onErrorContainer: {
                    DEFAULT: '#FFDAD6',
                },
                /*
                |--------------------------------------------------
                | Warning
                |--------------------------------------------------
                */
                warning: {
                    DEFAULT: '#FCB974',
                },
                onWarning: {
                    DEFAULT: '#492900',
                },
                warningContainer: {
                    DEFAULT: '#693C00',
                },
                onWarningContainer: {
                    DEFAULT: '#FFDCBD',
                },
                /*
                |--------------------------------------------------
                | Success
                |--------------------------------------------------
                */
                success: {
                    DEFAULT: '#A0D49B',
                },
                onSuccess: {
                    DEFAULT: '#083910',
                },
                successContainer: {
                    DEFAULT: '#225025',
                },
                onSuccessContainer: {
                    DEFAULT: '#BBF0B5',
                },
                /*
                |--------------------------------------------------
                | New Setting
                |--------------------------------------------------
                */
                new: {
                    DEFAULT: '#9FCAFD',
                },
                onNew: {
                    DEFAULT: '#003257',
                },
                newContainer: {
                    DEFAULT: '#184974',
                },
                onNewContainer: {
                    DEFAULT: '#D1E4FF',
                },
                /*
                |--------------------------------------------------
                | Shadow/Outline
                |--------------------------------------------------
                */
                shadow: {
                    DEFAULT: '#000000',
                },
                outline: {
                    DEFAULT: '#948F99',
                },
            },
        },
    },

    plugins: [],
};
