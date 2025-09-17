import { Logo } from './logo';
import { Navigation } from './navigation';

export const SelectionDropDown = ({dietisten, selectedDietistId}) => (
    <div className="selection-dropdown">
        <label>Selecteer diëtist: </label>
        <select
            className="select"
            value={selectedDietistId || ''}
            onChange={selectedDietistId}
        >
        {dietisten.map((d) => (
            <option key={d.id} value={d.id}>
            {d.naam}
            </option>
        ))}
        </select>
    </div>
);