import { useCallback, useEffect, useRef, useState } from 'react';
import { projects } from '../../data/projects';

function readRoute() {
  const id = new URL(location.href).searchParams.get('work');
  return id === 'all' || projects.some((p) => p.id === id) ? id : null;
}
export default function useProjectNavigation() {
  const [route, setRoute] = useState(readRoute);
  const [origin, setOrigin] = useState(null);
  const source = useRef(null),
    afterExit = useRef(null);
  useEffect(() => {
    function pop() {
      setRoute(readRoute());
    }
    addEventListener('popstate', pop);
    return () => removeEventListener('popstate', pop);
  }, []);
  function open(id, trigger, replace = false) {
    if (id === route) return;
    if (!route) setOrigin(trigger);
    const card = trigger?.closest('article');
    source.current = {
      trigger,
      media: card?.querySelector('.project-art')?.getBoundingClientRect(),
      heading: card?.querySelector('h3')?.getBoundingClientRect(),
    };
    const url = new URL(location.href);
    url.searchParams.set('work', id);
    const depth = (route ? history.state?.workDepth || 0 : 0) + (replace ? 0 : 1);
    history[replace ? 'replaceState' : 'pushState'](
      { ...history.state, workDepth: depth, fromArchive: route === 'all' },
      '',
      url
    );
    setRoute(id);
  }
  function close(all = false) {
    const depth = history.state?.workDepth;
    if (all) {
      const url = new URL(location.href);
      url.searchParams.delete('work');
      const state = { ...(history.state || {}) };
      delete state.workDepth;
      delete state.fromArchive;
      history.replaceState(state, '', url);
      setRoute(null);
      return;
    }
    if (depth) {
      history.go(-1);
      return;
    }
    const url = new URL(location.href);
    url.searchParams.delete('work');
    history.replaceState(history.state, '', url);
    setRoute(null);
  }
  const finish = useCallback(() => {
    const action = afterExit.current;
    afterExit.current = null;
    action?.();
  }, []);
  return { route, origin, source, open, close, afterExit, finish };
}
