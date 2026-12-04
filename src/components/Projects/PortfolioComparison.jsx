import { useId, useState } from 'react';
import { FiChevronsLeft, FiChevronsRight } from 'react-icons/fi';
import earlier from '../../assets/projects/portfolio-original.webp';
import current from '../../assets/projects/portfolio-current.webp';
import './PortfolioComparison.css';

export default function PortfolioComparison() {
  const [split, setSplit] = useState(50);
  const caption = useId();
  return (
    <figure className="portfolio-comparison">
      <figcaption id={caption}>Compare homepage versions</figcaption>
      <div className="comparison-frame" style={{ '--split': split + '%' }}>
        <img src={current} alt="Current homepage with chapter navigation and a tabbed code editor" width="900" height="504" loading="lazy" />
        <img className="comparison-earlier" src={earlier} alt="Earlier homepage with a welcome badge and a single student profile file" width="900" height="504" loading="lazy" />
        <div className="comparison-marker" aria-hidden="true">
          <span><FiChevronsLeft /><FiChevronsRight /></span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          step="1"
          value={split}
          aria-labelledby={caption}
          aria-valuetext={split + '% earlier version, ' + (100 - split) + '% current version'}
          onChange={event => setSplit(Number(event.currentTarget.value))}
        />
        <span className="comparison-version earlier" aria-hidden="true" data-visible={split > 17}>Earlier</span>
        <span className="comparison-version current" aria-hidden="true" data-visible={split < 82}>Current</span>
      </div>
    </figure>
  );
}
