import inspect
import logging
import sys
from pathlib import Path

from loguru import logger


CONSOLE_FORMAT = (
    "<green>{time:YYYY-MM-DD HH:mm:ss.SSS}</green> | "
    "<level><bold>{level: <8}</bold></level> | "
    "<cyan>{name}:{function}:{line}</cyan> | "
    "<level>{message}</level>"
)
FILE_FORMAT = "{time:YYYY-MM-DD HH:mm:ss.SSS} | {level: <8} | {name}:{function}:{line} | {message}"


class InterceptHandler(logging.Handler):
    def emit(self, record: logging.LogRecord):
        try:
            level = logger.level(record.levelname).name
        except ValueError:
            level = record.levelno

        frame = inspect.currentframe()
        depth = 0
        while frame:
            filename = frame.f_code.co_filename
            is_logging = filename == logging.__file__
            if depth > 0 and not is_logging:
                break
            frame = frame.f_back
            depth += 1

        logger.opt(depth=depth, exception=record.exc_info).log(
            level, record.getMessage()
        )


def setup_logger():
    log_dir = Path("logs")
    log_dir.mkdir(parents=True, exist_ok=True)

    logger.remove()
    logger.level("DEBUG", color="<blue>")
    logger.level("INFO", color="<green>")
    logger.level("WARNING", color="<yellow>")
    logger.level("ERROR", color="<red>")
    logger.level("CRITICAL", color="<RED>")

    logger.add(sys.stderr, level="DEBUG", format=CONSOLE_FORMAT, colorize=True)
    logging.basicConfig(
        handlers=[InterceptHandler()],
        level=logging.DEBUG,
        force=True,
    )
    for name in ("uvicorn", "uvicorn.error", "uvicorn.access"):
        standard_logger = logging.getLogger(name)
        standard_logger.handlers.clear()
        standard_logger.propagate = True

    logger.add(
        log_dir / "app.log",
        rotation="10 MB",
        retention="10 days",
        level="INFO",
        format=FILE_FORMAT,
        colorize=False,
    )
    logger.add(
        log_dir / "error.log",
        rotation="5 MB",
        retention="30 days",
        level="ERROR",
        format=FILE_FORMAT,
        colorize=False,
    )
    logger.add(
        log_dir / "debug.log",
        rotation="5 MB",
        retention="7 days",
        level="DEBUG",
        format=FILE_FORMAT,
        colorize=False,
    )
    logger.add(
        log_dir / "warning.log",
        rotation="5 MB",
        retention="14 days",
        level="WARNING",
        format=FILE_FORMAT,
        colorize=False,
    )
    logger.add(
        log_dir / "critical.log",
        rotation="5 MB",
        retention="60 days",
        level="CRITICAL",
        format=FILE_FORMAT,
        colorize=False,
    )


def log_debug(event: str, message: str = ""):
    logger.debug(f"{event} - {message}" if message else event)


def log_info(event: str, message: str = ""):
    logger.info(f"{event} - {message}" if message else event)


def log_warning(event: str, message: str = ""):
    logger.warning(f"{event} - {message}" if message else event)


def log_error(event: str, message: str = ""):
    logger.error(f"{event} - {message}" if message else event)


def log_critical(event: str, message: str = ""):
    logger.critical(f"{event} - {message}" if message else event)