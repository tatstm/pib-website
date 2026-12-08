# Editing the PIB website

You edit the site through web forms. You never need to touch code. Every time you press **Save**, the site rebuilds itself and your change is live in about two minutes.

## Signing in

1. Go to **https://app.pagescms.org** and sign in with your own GitHub account.
2. Open the **pib-website** project. (If you do not see it, ask a co-head to add your GitHub account to the repo.)

You will see five sections on the left: **Weekly Brief**, **Events**, **Posts**, **Board** and **Site settings**.

## Post the Weekly Brief (about 10 minutes)

1. Open **Weekly Brief** and press **Add an entry**.
2. Set **Week of** to the Monday the brief goes up.
3. For each item in the shared Google Doc, press **Add** under Items and paste:
   - **Headline**: 90 characters at most.
   - **Summary**: 1 to 3 sentences, 400 characters at most. Facts only, no opinion.
   - **Category**: optional.
   - **Sources**: at least one. Give the source's name and the full link.
4. A brief needs 3 to 8 items.
5. Press **Save**. Link the brief in the Instagram story.

Before you save, a second board member reads every item for neutrality and sourcing.

**Meme of the week** is optional. If you add an image, you must also write alt text that describes it.

## Add an event

1. Open **Events** and press **Add an entry**.
2. Fill in the title, series, start time and location. Times are Milton time.
3. If the time is split (for example lunch and a club block), write it in **Time note**. That text replaces the time.
4. Upload the **poster** and write **Poster alt text** saying what the poster says.
5. Write a **Summary** of 200 characters at most.
6. Press **Save**.

The day after the event, it moves from "Upcoming" to "Past" by itself.

## Write a post

1. Open **Posts** and press **Add an entry**.
2. Pick the **Type**: Explainer, Straus Recap, Interview or Announcement.
3. Fill in the title, date, summary and authors (first name and class year are enough).
4. Write the body.
5. Two types have an extra rule:
   - A **Straus Recap** must select the **Event** it recaps. The event page then shows a "Read the recap" button.
   - An **Explainer** must list at least one **Source**.
6. Press **Save**.

## Make a quiz

1. Open **Quizzes** and choose **Add an entry**.
2. Give it a title and a date, and write 3 to 12 questions.
3. For each question, add 2 to 4 options, then type the number of the right one (1 for the first option, 2 for the second).
4. Write a sentence or two saying why the answer is right. Readers see it as soon as they answer, so stick to facts that a brief item or a linked source backs up.
5. Optional: add a "read more" link to the brief or post the answers come from. It appears beside the score.

The newest quiz is shown on the home page and at the top of the Quiz page. Readers pick an answer, see at once whether they were right, and get a score at the end. If the quiz stats service is set up (see HANDOVER.md), each answer is counted anonymously so readers can see what share of answers were right; nothing else is saved.

## Update the board (each September)

Open **Board**. Add new members, and switch **On the board now** off for people who have left. Do not delete them. Add a name only with that person's consent. The About page lists names, roles and class years, plus an email address for anyone who has one filled in; it does not show portraits.

## Add photos (optional)

The site works with no photos at all. When you have some (for example from PIB's Instagram), open **Site settings** and add them under **Photos**. Each photo needs:

- **Image**: upload the file. Landscape photos work best; they are cropped to 4:3.
- **Alt text**: one sentence saying what the photo shows, for someone who cannot see it.
- **Caption** (optional): a short line shown under the photo, such as "Straus Dessert, October 2026".

The **first** photo appears beside the headline on the home page. **All** photos appear in a grid on the About page. Remove every photo and both places disappear again. Only use photos the people in them have agreed to.

If you edit files directly instead: put the image in `src/assets/photos/` and list it under `photos:` in `src/data/site.yaml` (the file shows an example).

## Drafts

Switch **Draft** on to save something without publishing it. Switch it off when it is ready.

## If something goes wrong

- **My change did not appear.** Wait two minutes and refresh. If it still is not there, the site refused the entry because a rule was broken, and the old version stayed up. Nothing is broken.
- **How do I see what was wrong?** On GitHub, open the repo, then the **Actions** tab. The newest run has a red cross. Open it and read the message. It names the entry and the field, for example "Every brief item needs at least one source link."
- **Most common causes:** a brief item with no source, an image with no alt text, a headline over 90 characters, a recap with no event selected.
- Fix the entry in the CMS and save again.

## Changing the email, Instagram or form links

Open **Site settings**. A field left as `TODO` is hidden on the site.

For the Google Form: **Google Form link** is the normal share link. **Google Form embed link** is the address inside `src="..."` when you choose Send, then the `< >` embed tab.
