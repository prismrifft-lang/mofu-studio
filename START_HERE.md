# Your first flight

Your goal is to change one thing on a dragon and see it in a game. You can do this in the browser. No coding, game engine or AI account is needed for the first flight.

1. On the website, choose **Start with Rai**. Look for the gold armor.
2. Under **Items**, select **Moonlit**. On a phone, tap **Customize** to find Items. Rai should now have silver armor and purple ribbons.
3. Choose **Export → Play in Sky Run**. When Rai appears, choose **Start flight**. Drag up or down, or use the arrow keys, to steer the glowing diamond through a ring.
4. Pause and choose **Edit in Mofu Studio**. Your changes come back with you.

## Keep your work

- **Save** keeps an editable project for you or an AI agent. Use **Open** to continue editing.
- **Export → Animated GLB → Mobile → Download GLB** saves a 3D file containing the creature, its materials and movement. Import it into your own game with animated glTF 2.0 support. Try the **Flight** clip first.
- **Play in Sky Run** is part of the website. If you opened the standalone HTML editor, export a GLB and use **Load GLB** in Sky Run on the website.

## A first job for your AI agent

Give an agent that edits files a copy of the saved project. Try this prompt.

> Make a copy of this project. Change only the ribbon color by setting animal.silk to #e65057. Leave the original untouched.

Open the edited copy. You should see red ribbons. If your agent can also run local commands, the optional Agent Kit can export a GLB directly into a project. Its README covers the one-time setup.

## If you are starting with downloads

You can open the standalone HTML editor in Chrome or Edge and use **Open** to load Aster.glb. For the complete site, extract the website ZIP, serve the folder containing index.html over HTTP and open it in your browser. If Python is installed, run the command below in that folder, then visit http://127.0.0.1:8080/.

```sh
python -m http.server 8080 --bind 127.0.0.1
```
