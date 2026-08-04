"""
BuildX Native Filesystem MCP Server
Provides sandboxed file system access for agents, scoped to a project directory.
Runs in-process (transport="python_module") — replaces the broken stdio npx transport.
"""
import os
import re
import shutil
import logging
from pathlib import Path

from django.conf import settings

logger = logging.getLogger(__name__)


class FilesystemMCPServer:
    """
    Safe, sandboxed filesystem access for a single project.
    All paths are resolved and validated to remain within the project root.
    """

    def __init__(self, project_id: str):
        self.project_id = project_id
        self.root = Path(settings.MCP_FILESYSTEM_ROOT) / project_id
        # Ensure the project sandbox directory exists
        self.root.mkdir(parents=True, exist_ok=True)
        logger.debug(f"FilesystemMCPServer initialized at {self.root}")

    # ─── Path Safety ──────────────────────────────────────────────────────────

    def _safe_path(self, relative_path: str) -> Path:
        """
        Resolve a relative path within the project root.
        Raises ValueError if the path would escape the sandbox.
        """
        # Strip leading slashes so Path joining works predictably
        cleaned = relative_path.lstrip("/")
        resolved = (self.root / cleaned).resolve()
        try:
            resolved.relative_to(self.root.resolve())
        except ValueError:
            raise ValueError(
                f"Path '{relative_path}' escapes the project sandbox. "
                f"All paths must be relative to the project root."
            )
        return resolved

    # ─── Core Operations ──────────────────────────────────────────────────────

    def read_file(self, path: str = "", **kwargs) -> dict:
        """Read the contents of a file within the project directory."""
        if not path:
            path = kwargs.get('filename', '')
        if not path:
            return {"success": False, "error": "path is required"}
        try:
            file_path = self._safe_path(path)
            if not file_path.exists():
                return {"success": False, "error": f"File not found: {path}"}
            if not file_path.is_file():
                return {"success": False, "error": f"Not a file: {path}"}
            content = file_path.read_text(encoding="utf-8")
            return {"success": True, "content": content, "path": str(file_path)}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"read_file error [{path}]: {e}")
            return {"success": False, "error": str(e)}

    def write_file(self, path: str = "", content: str = "", **kwargs) -> dict:
        """Write content to a file, creating parent directories as needed."""
        if not path:
            path = kwargs.get('filename', '')
        if not path:
            return {"success": False, "error": "path is required"}
        try:
            file_path = self._safe_path(path)
            file_path.parent.mkdir(parents=True, exist_ok=True)
            file_path.write_text(content, encoding="utf-8")
            return {"success": True, "path": str(file_path), "bytes_written": len(content.encode("utf-8"))}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"write_file error [{path}]: {e}")
            return {"success": False, "error": str(e)}

    def list_directory(self, path: str = "", **kwargs) -> dict:
        """List the contents of a directory within the project."""
        try:
            dir_path = self._safe_path(path) if path else self.root
            if not dir_path.exists():
                return {"success": False, "error": f"Directory not found: {path}"}
            if not dir_path.is_dir():
                return {"success": False, "error": f"Not a directory: {path}"}

            entries = []
            for entry in sorted(dir_path.iterdir()):
                rel = entry.relative_to(self.root)
                entries.append({
                    "name": entry.name,
                    "path": str(rel),
                    "type": "directory" if entry.is_dir() else "file",
                    "size": entry.stat().st_size if entry.is_file() else None,
                })
            return {"success": True, "entries": entries, "count": len(entries)}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"list_directory error [{path}]: {e}")
            return {"success": False, "error": str(e)}

    def create_directory(self, path: str = "", **kwargs) -> dict:
        """Create a directory (and any missing parent directories)."""
        if not path:
            return {"success": False, "error": "path is required"}
        try:
            dir_path = self._safe_path(path)
            dir_path.mkdir(parents=True, exist_ok=True)
            return {"success": True, "path": str(dir_path)}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"create_directory error [{path}]: {e}")
            return {"success": False, "error": str(e)}

    def move_file(self, source: str = "", destination: str = "", **kwargs) -> dict:
        """Move or rename a file within the project sandbox."""
        if not source or not destination:
            return {"success": False, "error": "source and destination are required"}
        try:
            src = self._safe_path(source)
            dst = self._safe_path(destination)
            if not src.exists():
                return {"success": False, "error": f"Source not found: {source}"}
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(src), str(dst))
            return {"success": True, "source": str(src), "destination": str(dst)}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"move_file error [{source} -> {destination}]: {e}")
            return {"success": False, "error": str(e)}

    def search_files(self, pattern: str = "", path: str = "", **kwargs) -> dict:
        """
        Search for files matching a glob or regex pattern within the project.
        Uses glob for simple patterns (e.g. '*.py'), regex for complex ones.
        """
        try:
            search_root = self._safe_path(path) if path else self.root
            if not search_root.exists():
                return {"success": False, "error": f"Search path not found: {path}"}

            matches = []

            # Try glob first
            if pattern and any(c in pattern for c in ["*", "?", "["]):
                for match in search_root.rglob(pattern):
                    rel = match.relative_to(self.root)
                    matches.append({
                        "path": str(rel),
                        "type": "directory" if match.is_dir() else "file",
                    })
            elif pattern:
                # Regex/substring search over file names and contents
                try:
                    regex = re.compile(pattern, re.IGNORECASE)
                except re.error:
                    regex = re.compile(re.escape(pattern), re.IGNORECASE)

                for file in search_root.rglob("*"):
                    if file.is_file():
                        rel = str(file.relative_to(self.root))
                        if regex.search(file.name):
                            matches.append({"path": rel, "type": "file", "match": "filename"})
                        else:
                            try:
                                text = file.read_text(encoding="utf-8", errors="ignore")
                                if regex.search(text):
                                    matches.append({"path": rel, "type": "file", "match": "content"})
                            except Exception:
                                pass
            else:
                # No pattern, just list all files up to a limit
                for file in search_root.rglob("*"):
                    if file.is_file():
                        rel = str(file.relative_to(self.root))
                        matches.append({"path": rel, "type": "file"})
                        if len(matches) >= 100:
                            break

            return {"success": True, "matches": matches[:100], "count": len(matches)}
        except ValueError as e:
            return {"success": False, "error": str(e)}
        except Exception as e:
            logger.error(f"search_files error [pattern={pattern}]: {e}")
            return {"success": False, "error": str(e)}
