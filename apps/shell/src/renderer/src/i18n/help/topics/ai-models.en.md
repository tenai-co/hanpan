# AI models and settings

## Where the settings are

Open **Settings** from the row at the bottom left of Home and choose **AI**. From the top, the page shows **Subscription connection**, **Use for free**, **Local AI**, **AI to use**, **AI privacy notice (what leaves this PC)** and **Advanced**. A subscription connection is all most people need, and it has its own article: [Subscription connection](help://subscription).

Everything that takes a key, and the setting for automatic requests, is under **Advanced**, at the bottom of the same page. It stays closed until you open it.

## The default: your subscription

- **AI to use** starts on **Automatic**. It picks a connected subscription in this order: Claude, ChatGPT, Codex, Antigravity. Antigravity is used only for requests a person types in.
- Automatic never picks anything that costs extra money. An API key is used only while you choose that provider yourself under **AI to use**. Automatic does not pick a local AI server either.
- The model list at the bottom of each AI panel shows the subscriptions first, then the key providers you have finished setting up. Under a subscription, **Default model** is the standard model for that subscription.

## Local AI (models that run on your own PC)

**Local AI** connects GenOffice to an AI model running on this PC or on another computer you control. A program that serves the model (a server), such as Ollama, LM Studio or vLLM, must be running first. It needs no subscription and no API key, and the documents in a chat go only to that server.

1. Under Settings ▸ AI, in **Local AI**, click **Add server**.
2. Under **Server type**, choose **Ollama**, **LM Studio**, **vLLM** or **Other / OpenAI-compatible**. The first three fill in their usual address on this PC. For Ollama that is `http://127.0.0.1:11434/v1`.
3. If needed, change the **Name**, **Address**, **API key (optional)** and **First response limit (minutes)**. The first response limit is between 1 and 10 minutes, and starts at 5.
4. Click **Refresh model list**. When the server's models appear, choose the one to use. If the list is empty or cannot be read, type the model's name in **Model ID**.
5. Click **Test connection**. The result has four rows: **Server**, **Model**, **Conversation** and **Tool call**.
6. Click **Save**.
7. In **AI to use** on the same page, choose the server you saved. From then on, chats in the AI panel go to that server.

- Saving a server never changes the AI in use. It is used only once you choose it, as in step 7.
- Each row of the connection test reads **Passed**, **Failed**, **Skipped** or **Not confirmed**. When **Tool call** is **Not confirmed**, "No tool call was seen. This is not a connection failure." is shown as well. It means chatting works, but the model may not be able to edit documents itself.
- **Tool calling** is the AI's ability to call the app's editing functions and change a document itself. When you choose a model, **Model details** show **Tool calling** and **Image input** as **Supported**, **Not supported** or **Not confirmed**. A model whose tool calling is not supported does not edit documents directly and only suggests text.
- Sending a picture to a model whose **Image input** is not supported may fail. If you work with pictures, choose a model that supports image input.
- **Model details** also have **Context** (how much text it can read at once), **Maximum context** and **Notes**. Each value shows where it came from (**Server**, **Test** or **User**). If a value the server reported is wrong you can change it, and **Check on server again** asks the server again.
- When the address points to another computer, "Documents are sent to this server." appears; when it is another computer and starts with `http://`, "Documents are sent to this address without encryption." appears. The address cannot contain a user name and password.
- Saved servers are listed with their name, address, status (**Online**, **Offline**, **Error** or **Not checked**) and number of models, and the one in use is marked **In use**. This page never connects to a server on its own; the status changes when you check with a button.
- Choose a server and click **Delete** to remove it. Deleting the server in use asks first, and afterwards no other server is chosen automatically.

## API keys (Advanced ▸ AI Model)

For people who would rather pay a provider directly, or run a model of their own.

- Choose a **Provider** and enter its **API Key** (and, for some providers, the **Server address (Base URL)**). Pick a **Model**, then click **Save**. The list covers OpenAI-compatible servers, Anthropic, Gemini, DeepSeek, DashScope (qwen), Atlas Cloud and more.
- The **Provider** list here only decides whose fields are on screen. It does not change which AI is in use; that is always **AI to use**. When a provider you saved is not the AI in use, **Use this AI** appears at the top; clicking it makes that provider the **AI to use**.
- Chats on a key provider use your own key, and that provider charges you for them.
- Keys are stored in the app's settings file on this computer and sent only in request headers.
- **Test connection** checks, before you save, that the endpoint can be reached and that the chosen model is in its list.
- The server address (Base URL) may carry a path and a query string (gateway style). The endpoint path is still appended correctly.
- For servers you run yourself, several **endpoints** can be saved and switched between at any time.
- **Codex executable** is only for a Codex program installed in an unusual place. Leave it empty and the program is found automatically.

## Let automatic requests use a subscription (Advanced)

Requests sent by a terminal command (`ieumoffice`) or by another program you connected (MCP, the way a coding agent calls GenOffice's functions) use a subscription only when this switch is on. It starts off. The switch is at the top of **Advanced** once you open it.

- The requests this switch covers are image generation, image analysis, PDF translation, AI page reading and book (EPUB) translation. It has nothing to do with requests a person types in the AI panel.
- When it is on, those requests use your Claude Code or Codex subscription. Image generation uses Codex only. ChatGPT connected directly cannot be used from a terminal command, and Antigravity is used only for requests a person types in, so neither is used.
- When it is off, those requests use key providers only. If there is no key either, the answer says the feature is unavailable and where this switch is. Web search always works, whatever the switch says.
- Turning it on shows a warning first: there is no hourly limit, so a program can send as many requests as it likes; the requests may carry the whole text of a document and pictures of its pages; and neither company recommends it, so your account may be restricted. It turns on only when you click **Turn on anyway** after reading it.
- Even when it is on, requests are handled one at a time, in turn. When several programs send at once, they wait for their turn.
- A switch you turned on in an earlier version may now read as off. Agree to the new warning to turn it on again.

## Which feature needs what

| Feature                                             | What it runs on                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat and editing in the AI panel                    | Your subscription, a key provider you chose yourself, or a local AI server you chose yourself.                                                                                                                                                                                                                            |
| Understanding a picture                             | The AI you are chatting with looks at the picture itself. No extra key is needed. A separate analysis provider can be chosen under Advanced.                                                                                                                                                                              |
| Generating a picture                                | With a Codex subscription connected, pictures are made on that subscription. Otherwise a key is needed. Under Advanced ▸ AI Media & Search, in **Image generation**, choose **Codex subscription** or a key provider. With neither, image generation is unavailable, and AI Slides uses pictures found by search instead. |
| Video and audio analysis                            | A key provider that supports video, chosen under Advanced ▸ AI Media & Search.                                                                                                                                                                                                                                            |
| Web and image search, reading a page by its address | Free by default, with no key. A search provider key is optional.                                                                                                                                                                                                                                                          |
| Search inside your own files                        | Runs on this computer. Reranking the results through an outside service is optional and off by default.                                                                                                                                                                                                                   |

Under **Advanced ▸ AI Media & Search**, a provider's key and server address (Base URL) are entered once and shared by every feature that uses that provider.

## When changes apply

- Model and endpoint changes apply immediately. A conversation in progress keeps the old settings until its next turn.
