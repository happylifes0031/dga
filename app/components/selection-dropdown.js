import { Logo } from './logo';
import { Navigation } from './navigation';

export const SelectionDropDown = ({ dietisten, selectedDietistId, selectedDietist }) => (
  <div className="selection-dropdown">
    <label>Selecteer diëtist: </label>
    <select
      className="select"
      value={selectedDietistId || ''} // Dit moet de id zijn
      onChange={selectedDietist}
    >
      <option value="">-- Kies een diëtist --</option>
      {dietisten.map((d) => (
        <option key={d.id} value={d.id}>
          {d.name}
        </option>
      ))}
    </select>
  </div>
);