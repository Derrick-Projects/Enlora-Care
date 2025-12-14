
  # Enlora Care

  This is a code bundle for Enlora Care (Prostate Cancer Support App). The original project is available at https://www.figma.com/design/rtkZkUtTT56PaZaNHRC3sH/Prostate-Cancer-Support-App.

  ## Running the code

  1. Install frontend deps and start Vite dev server:
    ```bash
    npm install
    npm run dev
    ```
  2. Serve the PHP API (one option during development):
    ```bash
    php -S localhost:8000 -t api
    ```
    or configure Apache in XAMPP to point to the `api/` directory.

  ## AI Provider Configuration

  AI features default to a safe mock mode. To use a local Ollama runtime running Mistral:

  1. Install [Ollama](https://ollama.com/) and run `ollama pull mistral`.
  2. Create a `.env` file in the project root with:
     ```bash
     AI_ENABLED=true
     AI_PROVIDER=ollama
     OLLAMA_BASE_URL=http://localhost:11434
     OLLAMA_MODEL=mistral
     ```
  3. Restart your PHP server so the new environment variables load.

  Need a cloud fallback instead? Set `AI_PROVIDER=huggingface` and provide `HF_API_KEY`/`HF_MODEL` as before. If `.env` is absent, you can also define these variables via your web server (Apache `SetEnv`, IIS config, etc.).

  ## Database Migrations

  AI logging tables and new feature tables live in `api/db/migrations`. Apply them via:
  ```bash
  php api/db/run_migrations.php
  ```
  or import the SQL directly into MySQL.

  ## Private Notes (text + voice)

  The private notes feature lets each authenticated user store text snippets or short voice memos:
  - Run the migrations above to create the `private_notes` table.
  - Voice clips are saved under `storage/voice_notes/<user_id>`; the folder is created automatically and is gitignored.
  - API endpoints live under `api/notes/*` (create, list, delete, audio streaming).
  - The React client renders the "Notes" tab in the bottom navigation for capture and playback.
  