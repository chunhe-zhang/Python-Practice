// One worker per page. Download time does not count against the execution limit.
let worker;
export function runPython(payload, onStatus) {
  return new Promise((resolve, reject) => {
    let timer;
    function stop(message) {
      clearTimeout(timer);
      worker?.terminate();
      worker = undefined;
      reject(new Error(message));
    }
    function waiting() {
      return setTimeout(() => stop('Python took too long to load. Check your connection and try again.'), 45000);
    }
    onStatus(worker ? 'Running…' : 'Starting Python…');
    worker ??= new Worker('./python-worker.js?v=4', { type: 'module' });
    timer = waiting();
    worker.onerror = () => stop('Python could not start. Check your connection and try again.');
    worker.onmessage = ({ data }) => {
      clearTimeout(timer);
      if (data.loading) {
        onStatus(data.loading);
        timer = waiting();
      } else if (data.ready) {
        onStatus('Running…');
        timer = setTimeout(() => stop('Your code took too long. Check for an infinite loop.'), 5000);
      } else if (data.fatal) {
        stop(data.fatal);
      } else {
        worker.onmessage = null;
        resolve(data);
      }
    };
    worker.postMessage(payload);
  });
}
