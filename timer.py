import math
import shutil
import time


def timed_input(time_limit):
    # Windows provides non-blocking keyboard input through msvcrt.
    import msvcrt

    start = time.monotonic()
    answer = []
    submitted = False
    last_line = ""

    while True:
        elapsed = time.monotonic() - start
        remaining = max(0, math.ceil(time_limit - elapsed))
        minutes, seconds = divmod(remaining, 60)

        prefix = f"Time left: {minutes:02d}:{seconds:02d} | Your answer: "
        width = shutil.get_terminal_size((80, 24)).columns - 1
        visible_answer = "".join(answer)[-max(1, width - len(prefix)):]

        line = (prefix + visible_answer).ljust(width)
        if line != last_line:
            print("\r" + line, end="", flush=True)
            last_line = line

        if elapsed >= time_limit:
            break

        if msvcrt.kbhit():
            key = msvcrt.getwch()

            if key == "\r":
                submitted = True
                break
            if key == "\x03":
                raise KeyboardInterrupt
            if key == "\b":
                if answer:
                    answer.pop()
            elif key in ("\x00", "\xe0"):
                msvcrt.getwch()
            elif key.isprintable():
                answer.append(key)

        time.sleep(0.03)

    print()
    elapsed = time.monotonic() - start
    return "".join(answer), elapsed, submitted and elapsed <= time_limit
