import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gitHead } from './git-head.js';

function slugify(name) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'course';
}

const WELCOME_MD = `## Learn

Welcome to your new course folder. Edit \`course.json\` with the course title and lesson list, then add lessons under \`lessons/\`.

Each lesson is a matching pair: \`lessons/<id>.md\` for prose and \`lessons/<id>.json\` for refs and practice steps. Use \`## Learn\`, an optional \`## Practice\`, and \`## Wrap up\` in the markdown file.

Point \`repolearn check\` and \`repolearn build\` at your source repo with \`--repo\`.

## Practice

Try \`repolearn check\` on this folder after you add your first real lesson.

## Wrap up

When check passes with zero blocks, run \`repolearn build --out\` to produce the static site.
`;

const WELCOME_JSON = {
  id: 'welcome',
  refs: {},
  steps: [
    {
      id: 'ready',
      prompt: 'Are you ready to replace this placeholder lesson with your own?',
      selfCheck: {
        expertAnswer: 'Yes. I will keep the Learn / Practice / Wrap up structure and run check after each lesson.',
        checklist: ['I know where course.json and lessons/ live', 'I will run repolearn check before build'],
      },
    },
  ],
};

const STYLE_MD = `# Style notes

Record feedback on the sample lesson here: tone, sentence length, how much code to quote, and interaction difficulty.
`;

export async function init(courseDir, { repo } = {}) {
  const entries = await readdir(courseDir).catch((err) => {
    if (err.code === 'ENOENT') return [];
    throw err;
  });
  if (entries.length > 0) throw new Error(`Refusing to init: "${courseDir}" exists and is not empty`);

  const absCourse = path.resolve(courseDir);
  const courseId = slugify(path.basename(absCourse));
  const repoName = path.basename(repo ? path.resolve(repo) : absCourse);
  // Only a --repo can say which commit the course is written against.
  const commit = repo ? await gitHead(path.resolve(repo)) : null;

  const course = {
    id: courseId,
    title: 'Course title',
    repo: {
      name: repoName,
      ...(commit ? { commit } : {}),
    },
    parts: [
      {
        id: 'part-1',
        title: 'Part 1',
        lessons: [
          {
            id: 'welcome',
            title: 'Welcome',
            objective: 'Learn how this course folder is laid out.',
          },
        ],
      },
    ],
  };

  await mkdir(path.join(absCourse, 'lessons'), { recursive: true });
  await mkdir(path.join(absCourse, 'notes'), { recursive: true });

  const files = [
    'course.json',
    'glossary.json',
    'map.json',
    'lessons/welcome.md',
    'lessons/welcome.json',
    'notes/style.md',
  ];

  await writeFile(path.join(absCourse, 'course.json'), `${JSON.stringify(course, null, 2)}\n`);
  await writeFile(path.join(absCourse, 'glossary.json'), '{ "terms": [] }\n');
  await writeFile(path.join(absCourse, 'map.json'), '{ "layers": [] }\n');
  await writeFile(path.join(absCourse, 'lessons/welcome.md'), WELCOME_MD);
  await writeFile(path.join(absCourse, 'lessons/welcome.json'), `${JSON.stringify(WELCOME_JSON, null, 2)}\n`);
  await writeFile(path.join(absCourse, 'notes/style.md'), STYLE_MD);

  return { files: files.sort() };
}