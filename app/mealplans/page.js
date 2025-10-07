// app/clients/page.js
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Header } from '../components/header';
import { SelectionDropDown } from '../components/selection-dropdown';
import { CustomRangeSlider } from '../components/customslider';
import '../styling/globals.css';

export default function MealPlanningPage() {
  const [list, setList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [form, setForm] = useState({ naam: '', email: '' });
  const [saving, setSaving] = useState(false);
  const [preDefinedMeal, setPreDefinedMeal] = useState(1);

  
  return (
    <html>
      <body>
          <div className='page-wrapper'>
            <Header />
              <div className='container'>


                {/* Lijst */}
                <div className="card">
                  <h3 style={{ marginTop: 0 }}>Voedingsschema bouwer:</h3>
                  
                  <SelectionDropDown 
                    arrayContent={[{id:1, name:'Fitness Spiergroei'},{id:2, name:'Nierziekte'}]} 
                    selectedID={preDefinedMeal} 
                    selectedMethod={(res) => { setPreDefinedMeal(res)}} 
                    selectTitle={"Selecteer schema"}
                  />

                  {loading && <div style={{ padding: 12 }}>Laden…</div>}

                  {err && <div style={{ padding: 12, color: 'var(--danger, #b00020)' }}>{err}</div>}

                  {!loading && !err && (
                    <div className='sliders-column'>
                        <CustomRangeSlider 
                            min={4.0}
                            max={10.0}
                            initial={6}
                            step={0.1}
                            title={'Zout'}
                        />
                        <CustomRangeSlider 
                            min={80}
                            max={150}
                            initial={90}
                            step={1}
                            title={'Eiwit'}
                        />
                    </div>
                  )}
                </div>

                <div style={{ height: 24 }} />
              </div>
            </div>
        </body>
      </html>
  );
}