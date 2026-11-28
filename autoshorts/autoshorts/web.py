"""Small local web app: upload a video, get shorts back. Runs on your own computer."""

from __future__ import annotations

import os
import threading
import time
import uuid

from .pipeline import Options, process

ROOT = os.path.abspath(os.environ.get("AUTOSHORTS_DATA", "autoshorts_data"))
JOBS: dict[str, dict] = {}


def create_app():
    from flask import Flask, abort, jsonify, render_template, request, send_from_directory

    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 ** 3

    @app.get("/")
    def index():
        return render_template("index.html")

    @app.post("/api/jobs")
    def create_job():
        f = request.files.get("video")
        if not f or not f.filename:
            return jsonify(error="Sila pilih fail video."), 400
        job_id = uuid.uuid4().hex[:10]
        job_dir = os.path.join(ROOT, job_id)
        os.makedirs(job_dir)
        ext = os.path.splitext(f.filename)[1].lower() or ".mp4"
        src = os.path.join(job_dir, "source" + ext)
        f.save(src)
        form = request.form
        opts = Options(
            count=int(form.get("count", 3)),
            min_len=float(form.get("min_len", 20)),
            max_len=float(form.get("max_len", 59)),
            target_len=float(form.get("target_len", 35)),
            language=form.get("language") or None,
            model=form.get("model", "small"),
            caption_style=form.get("style", "bold"),
            reframe=form.get("reframe", "auto"),
            captions=form.get("captions", "1") == "1",
            hook=form.get("hook", "1") == "1",
            hashtags=[t.strip() for t in form.get("tags", "").replace(",", " ").split() if t.strip()],
        )
        job = {"id": job_id, "status": "running", "progress": 0.0, "step": "Mula", "log": [],
               "clips": [], "name": f.filename, "created": time.time()}
        JOBS[job_id] = job

        def work():
            def log(msg):
                job["log"].append(str(msg))

            def prog(p, step):
                job["progress"], job["step"] = p, step
            try:
                job["clips"] = process(src, os.path.join(job_dir, "out"), opts, log=log, progress=prog)
                job["status"] = "done"
            except Exception as exc:
                job["status"] = "error"
                job["log"].append(f"RALAT: {exc}")

        threading.Thread(target=work, daemon=True).start()
        return jsonify(id=job_id)

    @app.get("/api/jobs/<job_id>")
    def job_status(job_id):
        job = JOBS.get(job_id)
        if not job:
            abort(404)
        return jsonify(job)

    @app.get("/files/<job_id>/<path:name>")
    def files(job_id, name):
        if job_id not in JOBS:
            abort(404)
        return send_from_directory(os.path.join(ROOT, job_id, "out"), name)

    return app


def serve(host: str = "127.0.0.1", port: int = 5000) -> None:
    os.makedirs(ROOT, exist_ok=True)
    print(f"AutoShorts berjalan: buka http://{host}:{port} dalam pelayar")
    create_app().run(host=host, port=port, threaded=True)
