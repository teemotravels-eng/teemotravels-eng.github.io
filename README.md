# Joshua M. Barrett’s portfolio

Open **Joshua-Barrett-Portfolio-Standalone.html** to read the portfolio offline. It includes six writing samples and both résumé PDFs. The opening links to the one-page résumé. The contact section has the one-page and two-page PDFs, a plain-text copy of the two-page version, and Josh’s LinkedIn profile.

## Publish on GitHub Pages

1. Extract **Joshua-Barrett-Portfolio-GitHub-Pages.zip**.
2. Create a public GitHub repository for the portfolio. Upload the extracted files to its root, keeping the **assets** and **samples** folders together. Include the empty **.nojekyll** file.
3. Commit to **main**. In **Settings → Pages**, select **Deploy from a branch**, then **main** and **/(root)**. Save.
4. When the site address appears, open it and test the work samples, email link, and both résumé downloads. Each full-length sample in **samples/** has its own shareable page.

[GitHub Pages publishing instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Update the portfolio

In an extracted site, edit the visible content in **index.html**. The **portfolio-config** block near its end holds the email address, profile links, and optional sample-card overrides. **resumeUrl** sets the two-page PDF destination and **onePageResumeUrl** sets the one-page destination. **CONTACT-CONFIG.example.json** shows both fields. If you change a destination in an extracted site, update the corresponding static links in **index.html** as well so the downloads also work with JavaScript disabled.

Each full-length sample lives in **samples/**. The SEO before-and-after keeps its original **seo-content-brief.html** address so earlier links still work. Research and reference links appear alongside the relevant examples.

**Joshua-Barrett-Resume.pdf** is the two-page résumé and keeps its existing address. **Joshua-Barrett-Resume-One-Page.pdf** is the shorter version. The hosting folder includes **resume.html** and **resume-one-page.html** as editable copies of the two versions and **resume-editable.txt** as a plain-text copy of the longer one. Keep the PDF filenames when replacing the files so previously shared links continue to work. The standalone page embeds both PDFs when rebuilt with these filenames.

In the original workspace, edit the résumé content in **work/blue-horizon/resume-variants.json**. Use **work/blue-horizon/build-resumes.cjs** to regenerate the public résumé files and **work/blue-horizon/build-resume-docx.py** to refresh the editable Word copies.

If you have the original project workspace, edit full-length samples in **work/blue-horizon/readers/**. For the home-page sample cards, edit the list in **work/blue-horizon/new-samples.cjs** and run **node work/blue-horizon/new-samples.cjs**. The other home-page sections and **contact.json** are in **work/blue-horizon/**. Run **node work/blue-horizon/compose.cjs**, then **node work/blue-horizon/package.cjs** to rebuild the hosting files, single-file preview and verified ZIP.
