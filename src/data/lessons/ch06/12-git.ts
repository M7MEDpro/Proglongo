import type { Command, Lesson } from '../types.ts';
import { cpp, p, t } from '../write.ts';

const ONE = cpp`#include <iostream>

int main() {
  std::cout << "Level 1\n";
  return 0;
}
`;
const TWO = ONE.replace('Level 1', 'Level 2');

/** Gets a fresh folder to the point where the first version is saved. */
const START: Command[] = [
  { ask: t('Start remembering this folder: `git init`', 'ابدأ افتكر الفولدر ده: `git init`'), run: 'git init', prints: 'Initialized empty Git repository in /home/nour/game/.git/', says: t('A hidden folder called `.git` now holds the whole history. Do not touch it by hand.', 'فولدر مخفي اسمه `.git` هيشيل التاريخ كله. ماتلمسوش بإيدك.') },
  { ask: t('Choose the file for the next photo: `git add main.cpp`', 'اختار الملف للصورة الجاية: `git add main.cpp`'), run: 'git add main.cpp', also: 'git add (?:\\.|-A)', prints: '', says: t('Chosen, not saved yet.', 'اخترته، بس لسه ماتحفظش.') },
  { ask: t('Take the photo: `git commit -m "First version"`', 'خد الصورة: `git commit -m "First version"`'), run: 'git commit -m "First version"', also: 'git commit -m ["\'](.+)["\']', prints: '[main (root-commit) 02c555f] {1}\n 1 file changed, 6 insertions(+)\n create mode 100644 main.cpp', says: t('Saved for good. `02c555f` is the name of this photo; yours will be different.', 'اتحفظت للأبد. `02c555f` ده اسم الصورة، وعندك هيبقى مختلف.') },
];

export const gitBasics: Lesson = {
  id: 'c6-git',
  title: t('Saving your work with Git', 'احفظ شغلك بـ Git'),
  shortTitle: 'Git',
  goal: t('Never lose working code again, and never be afraid to try something.', 'عمرك ما تضيّع كود شغال تاني، ولا تخاف تجرّب حاجة.'),
  xp: 60,
  steps: [
    {
      id: 'why',
      kind: 'idea',
      title: t('final_v3_REAL.cpp', 'ملف اسمه final_v3_REAL.cpp'),
      body: p(
        [
          'Everybody has made copies like that. It worked yesterday, today it does not, and nobody knows what changed.',
          '**Git** is a time machine for a folder. Whenever something works, you take a **photo** of all your files, called a **commit**. You can look at any old photo, compare it with today, and go back.',
          'Almost every programmer in the world uses it. **GitHub** is something else: a website that stores your photos online and lets others work with you.',
          'Get it from `git-scm.com`, then introduce yourself once: `git config --global user.name "Nour"` and `git config --global user.email "nour@example.com"`.',
        ],
        [
          'كلنا عملنا نسخ زي دي. كان شغال امبارح، والنهارده لأ، ومحدش عارف إيه اللي اتغير.',
          '**Git** آلة زمن للفولدر. كل ما حاجة تشتغل بتاخد **صورة** لكل ملفاتك، اسمها **commit**. وتقدر تبص على أي صورة قديمة، وتقارنها بالنهارده، وترجعلها.',
          'تقريبًا كل مبرمج في العالم بيستخدمه. أما **GitHub** فحاجة تانية: موقع بيحفظ الصور دي أونلاين، ويخلي غيرك يشتغل معاك.',
          'نزّله من `git-scm.com`، وبعدها عرّفه بنفسك مرة واحدة: `git config --global user.name "Nour"` و`git config --global user.email "nour@example.com"`.',
        ],
      ),
    },
    {
      id: 'places',
      kind: 'anatomy',
      stacked: true,
      title: t('Three places', '3 أماكن'),
      body: t('Think of a class photo.', 'تخيّل صورة الفصل.'),
      parts: [
        { code: 'Working folder', name: t('The schoolyard', 'الحوش'), says: t('Your files as they are now. You run around and change things.', 'ملفاتك زي ما هي دلوقتي. بتجري وتغيّر فيها براحتك.') },
        { code: 'Staging area', name: t('Standing in line for the photo', 'واقفين للصورة'), says: t('`git add` puts a file in the line. So you decide what belongs in this photo.', '`git add` بتوقّف الملف في الصف. يعني إنت اللي بتقرر مين يطلع في الصورة دي.') },
        { code: 'History', name: t('The album', 'الألبوم'), says: t('`git commit` presses the button. The photo is in the album, with a date, your name and a message.', '`git commit` بتدوس الزرار. والصورة بتدخل الألبوم، بتاريخ واسمك ورسالة.') },
      ],
    },
    {
      id: 'first',
      kind: 'terminal',
      title: t('The first photo', 'أول صورة'),
      body: t('`git status` is the question you can always ask. It changes nothing and tells you what to do next.', '`git status` السؤال اللي تقدر تسأله في أي وقت. مابيغيّرش حاجة، وبيقولك تعمل إيه بعد كده.'),
      files: { 'main.cpp': ONE },
      commands: [
        START[0],
        { ask: t('Ask how things stand: `git status`', 'اسأل الوضع إيه: `git status`'), run: 'git status', prints: 'On branch main\n\nNo commits yet\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n\tmain.cpp\n\nnothing added to commit but untracked files present (use "git add" to track)', says: t('**Untracked**: Git sees the file but does not remember it yet.', '**Untracked**: ‏Git شايف الملف، بس لسه مش بيفتكره.') },
        START[1],
        START[2],
        { ask: t('Ask again', 'اسأل تاني'), run: 'git status', prints: 'On branch main\nnothing to commit, working tree clean', says: t('**Clean** is the best word in Git: everything is safe.', '**Clean** أحلى كلمة في Git: كل حاجة في أمان.') },
      ],
      done: t('**add, commit.** You will do these two all day.', '**add وcommit.** دول اللي هتعملهم طول اليوم.'),
    },
    {
      id: 'undo',
      kind: 'terminal',
      title: t('What did I change?', 'أنا غيّرت إيه؟'),
      body: t('The first version is saved. Then somebody edits `main.cpp`, and it was a bad idea.', 'أول نسخة محفوظة. وبعدها حد عدّل `main.cpp`، وطلعت فكرة وحشة.'),
      files: { 'main.cpp': ONE },
      commands: [
        ...START,
        { ask: t('The file has changed. See the difference: `git diff`', 'الملف اتغيّر. شوف الفرق: `git diff`'), run: 'git diff', edit: { file: 'main.cpp', text: TWO }, prints: 'diff --git a/main.cpp b/main.cpp\nindex 4cce7f6..16db28e 100644\n--- a/main.cpp\n+++ b/main.cpp\n@@ -1,6 +1,6 @@\n #include <iostream>\n \n int main() {\n-  std::cout << "Level 1\\n";\n+  std::cout << "Level 2\\n";\n   return 0;\n }', says: t('`-` is the old line, `+` is the new one. Look at this before every commit.', '`-` السطر القديم، و`+` الجديد. بص على ده قبل كل commit.') },
        { ask: t('Throw the change away: `git restore main.cpp`', 'ارمي التغيير: `git restore main.cpp`'), run: 'git restore main.cpp', also: 'git restore \\.', prints: '', says: t('Careful: the change was never saved, so it is really gone.', 'خد بالك: التغيير ماكانش محفوظ، فراح بجد.') },
        { ask: t('Check', 'اتأكد'), run: 'git status', prints: 'On branch main\nnothing to commit, working tree clean', says: t('Back at the photo.', 'رجعنا للصورة.') },
      ],
      done: t('This is the real gift: you may break anything, because you can always go back.', 'دي الهدية الحقيقية: اكسر اللي تحبه، لأنك دايمًا تقدر ترجع.'),
    },
    {
      id: 'second',
      kind: 'terminal',
      title: t('An album of two', 'ألبوم فيه صورتين'),
      body: t('This time the change is good. Keep it.', 'المرة دي التغيير حلو. احتفظ بيه.'),
      files: { 'main.cpp': ONE },
      commands: [
        ...START,
        { ask: t('The game has Level 2 now. Put the file in line', 'اللعبة بقى فيها Level 2. وقّف الملف في الصف'), run: 'git add main.cpp', also: 'git add (?:\\.|-A)', edit: { file: 'main.cpp', text: TWO }, prints: '', says: t('Every new change has to be added again.', 'كل تغيير جديد لازم يتعمله add تاني.') },
        { ask: t('Commit with the message `"Add level 2"`', 'اعمل commit برسالة `"Add level 2"`'), run: 'git commit -m "Add level 2"', also: 'git commit -m ["\'](.+)["\']', prints: '[main 7be3a90] {1}\n 1 file changed, 1 insertion(+), 1 deletion(-)', says: t('One line replaced: one insertion, one deletion.', 'سطر اتبدل: واحد اتضاف وواحد اتشال.') },
        { ask: t('Open the album: `git log --oneline`', 'افتح الألبوم: `git log --oneline`'), run: 'git log --oneline', prints: '7be3a90 Add level 2\n02c555f First version', says: t('Newest first. With `git restore --source 02c555f main.cpp` you could bring the old file back.', 'الأحدث فوق. وبـ `git restore --source 02c555f main.cpp` تقدر ترجّع الملف القديم.') },
      ],
      done: t('Commit whenever something works. Ten small photos beat one big one.', 'اعمل commit كل ما حاجة تشتغل. عشر صور صغيرين أحسن من واحدة كبيرة.'),
    },
    {
      id: 'messages',
      kind: 'idea',
      title: t('Messages for your future self', 'رسايل لنفسك في المستقبل'),
      body: p(
        [
          'In three months you will search this list for the moment something broke. Help yourself:',
          '- Bad: `stuff`, `fix`, `asdf`, `final`\n- Good: `Fix crash when the list is empty`',
          'Finish this sentence: "This commit will... **add a high score table**". One topic per commit. If you need "and", make two.',
        ],
        [
          'بعد 3 شهور هتدوّر في القايمة دي على اللحظة اللي حاجة باظت فيها. ساعد نفسك:',
          '- وحش: `stuff` و`fix` و`asdf` و`final`\n- حلو: `Fix crash when the list is empty`',
          'كمّل الجملة دي: "This commit will... **add a high score table**". وموضوع واحد لكل commit. لو احتجت "and" يبقى خليهم اتنين.',
        ],
      ),
    },
    {
      id: 'ignore',
      kind: 'terminal',
      title: t('What does not belong in the photo', 'اللي مالوش مكان في الصورة'),
      body: t('The program `app` can be built from the code at any time, so it should not be saved. Names in the file `.gitignore` are invisible to Git.', 'البرنامج `app` ممكن يتبني من الكود في أي وقت، فمالوش لازمة يتحفظ. والأسماء اللي في ملف `.gitignore` ‏Git مابيشوفهاش.'),
      files: { 'main.cpp': ONE, app: 'This is a built program.\n' },
      commands: [
        START[0],
        { ask: t('The short form of status: `git status --short`', 'الـ status المختصرة: `git status --short`'), run: 'git status --short', also: 'git status -s', prints: '?? app\n?? main.cpp', says: t('`??` means unknown. Git offers to save the built program too.', '`??` يعني مش معروف. ‏Git بيعرض يحفظ البرنامج المبني كمان.') },
        { ask: t('A file `.gitignore` with the word `app` was added. Ask again', 'اتضاف ملف `.gitignore` جواه كلمة `app`. اسأل تاني'), run: 'git status --short', also: 'git status -s', edit: { file: '.gitignore', text: 'app\nbuild/\n' }, prints: '?? .gitignore\n?? main.cpp', says: t('`app` is gone from the list. `.gitignore` itself belongs in the photo.', '`app` اختفى من القايمة. و`.gitignore` نفسه مكانه في الصورة.') },
      ],
      done: t('Ignore everything that can be made again: programs, `*.o` files, the folder `build/`. And never commit **passwords**: the album forgets nothing.', 'تجاهل كل حاجة ممكن تتعمل تاني: البرامج وملفات `*.o` وفولدر `build/`. واوعى تعمل commit لـ **باسوردات**: الألبوم مابينساش.'),
    },
    {
      id: 'branch',
      kind: 'terminal',
      title: t('A parallel world', 'عالم موازي'),
      body: t('You want to try something wild, but the working version has to stay safe. A **branch** is a second line of photos.', 'عايز تجرّب حاجة مجنونة، بس النسخة الشغالة لازم تفضل في أمان. الـ **branch** خط صور تاني.'),
      files: { 'main.cpp': ONE },
      commands: [
        ...START,
        { ask: t('Create a branch and go there: `git switch -c levels`', 'اعمل branch وروحله: `git switch -c levels`'), run: 'git switch -c levels', also: 'git checkout -b levels', prints: "Switched to a new branch 'levels'", says: t('`-c` is short for create.', '`-c` اختصار create.') },
        { ask: t('Level 2 is written. Add and commit in one go: `git commit -am "Add level 2"`', 'Level 2 اتكتب. add وcommit مرة واحدة: `git commit -am "Add level 2"`'), run: 'git commit -am "Add level 2"', also: 'git commit -am ["\'](.+)["\']', edit: { file: 'main.cpp', text: TWO }, prints: '[levels 7be3a90] {1}\n 1 file changed, 1 insertion(+), 1 deletion(-)', says: t('`-a` adds every file Git already knows.', '`-a` بتعمل add لكل ملف Git عارفه أصلًا.') },
        { ask: t('Go back to the main line: `git switch main`', 'ارجع للخط الأساسي: `git switch main`'), run: 'git switch main', also: 'git checkout main', prints: "Switched to branch 'main'", says: t('Look at `main.cpp` on your disk now: it says Level 1 again.', 'لو بصيت على `main.cpp` على جهازك دلوقتي هتلاقيه رجع Level 1.') },
        { ask: t('It was a good idea. Bring it over: `git merge levels`', 'طلعت فكرة حلوة. هاتها هنا: `git merge levels`'), run: 'git merge levels', prints: 'Updating 02c555f..7be3a90\nFast-forward\n main.cpp | 2 +-\n 1 file changed, 1 insertion(+), 1 deletion(-)', says: t('The main line has the new photo too.', 'الخط الأساسي بقى عنده الصورة الجديدة كمان.') },
      ],
      done: t('If two branches changed the **same** line, Git asks you to choose. That is called a **merge conflict**. It looks scary, but it is only a question.', 'لو 2 branches غيّروا **نفس** السطر، ‏Git بيسألك تختار. ده اسمه **merge conflict**. شكله يخوّف، بس هو مجرد سؤال.'),
    },
    {
      id: 'github',
      kind: 'idea',
      title: t('Put it online', 'ارفعه أونلاين'),
      body: p(
        [
          'So far the album only lives on your computer. On `github.com` you create an empty **repository**, and it shows you the lines to copy. They look like this:',
          '- `git remote add origin https://github.com/you/game.git`: remember the address.\n- `git push -u origin main`: send all the photos.\n- Later just `git push` to send, `git pull` to receive.\n- `git clone <address>`: download a whole project, history included.',
          'Now your code survives a broken laptop. And your GitHub page is the first thing many companies look at.',
        ],
        [
          'لحد دلوقتي الألبوم على جهازك بس. على `github.com` بتعمل **repository** فاضي، وهو بيوريك السطور اللي تنسخها. شكلها كده:',
          '- `git remote add origin https://github.com/you/game.git`: افتكر العنوان.\n- `git push -u origin main`: ابعت كل الصور.\n- وبعد كده `git push` بس عشان تبعت، و`git pull` عشان تستقبل.\n- `git clone <address>`: نزّل مشروع كامل بتاريخه.',
          'كده كودك هيعيش حتى لو اللابتوب مات. وصفحتك على GitHub أول حاجة شركات كتير بتبص عليها.',
        ],
      ),
    },
    {
      id: 'recap',
      kind: 'recap',
      title: t('What you can do now', 'إنت دلوقتي بتعرف'),
      points: [
        t('`git add`, then `git commit -m "..."`, whenever something works.', '`git add` وبعدها `git commit -m "..."`، كل ما حاجة تشتغل.'),
        t('`git status` and `git diff` before you commit.', '`git status` و`git diff` قبل الـ commit.'),
        t('Try wild ideas on a branch: `git switch -c name`.', 'جرّب الأفكار المجنونة على branch: ‏`git switch -c name`.'),
        t('Built files and passwords do not belong in Git.', 'الملفات المبنية والباسوردات مكانهم مش Git.'),
      ],
      next: t('Next: a whole game, in proper files.', 'اللي جاي: لعبة كاملة، بملفات على أصولها.'),
    },
  ],
};
