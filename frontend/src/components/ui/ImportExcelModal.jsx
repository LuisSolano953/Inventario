"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import Modal from "./Modal.jsx";
import Button from "./Button.jsx";


export default function ImportExcelModal({
    open,
    onClose,
    endpoint,
    columns,
    onSuccess
}) {

    const [file, setFile] = useState(null);
    const [loading, setLoading] = useState(false);


    const handleFile = (e) => {

        const selected = e.target.files[0];

        if(!selected) return;

        setFile(selected);
    };

const descargarPlantilla = () => {

    const headers = columns.reduce((acc, col)=>{
        acc[col] = "";
        return acc;
    },{});


    const worksheet = XLSX.utils.json_to_sheet([
        headers
    ]);


    const workbook = XLSX.utils.book_new();


    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        "Plantilla"
    );


    XLSX.writeFile(
        workbook,
        "plantilla_importacion.xlsx"
    );

};

    const importar = async () => {

        if(!file){
            alert("Seleccione un archivo Excel");
            return;
        }


        setLoading(true);


        try {

            const buffer = await file.arrayBuffer();


            const workbook = XLSX.read(buffer);


            const sheet = workbook.Sheets[workbook.SheetNames[0]];


            const data = XLSX.utils.sheet_to_json(sheet);



            // validar columnas
            const valid = data.every(row =>
                columns.every(col => col in row)
            );


            if(!valid){
                throw new Error(
                    "El Excel no tiene las columnas requeridas"
                );
            }



            // enviar al backend
            await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}${endpoint}/importar`,
                {
                    method:"POST",
                    headers:{
                        "Content-Type":"application/json"
                    },
                    body:JSON.stringify(data)
                }
            );



            onSuccess();

            onClose();


        } catch(err){

            alert(err.message);

        } finally{

            setLoading(false);

        }

    };



return (

<Modal
open={open}
onClose={onClose}
title="Importar datos desde Excel"
>


<div className="space-y-4">


<div className="text-sm text-gray-600">

Columnas requeridas:

<ul className="list-disc ml-5">

{
columns.map(c=>(
<li key={c}>{c}</li>
))
}

</ul>

</div>



<input
type="file"
accept=".xlsx,.xls"
onChange={handleFile}
/>



{
file &&
<p className="text-sm text-green-600">
Archivo seleccionado: {file.name}
</p>
}



<div className="flex justify-end gap-2">
<Button
variant="secondary"
onClick={descargarPlantilla}
>
📄 Descargar plantilla Excel
</Button>

<Button
variant="secondary"
onClick={onClose}
>
Cancelar
</Button>


<Button
onClick={importar}
disabled={loading}
>

{
loading 
? "Importando..."
:"Importar"
}

</Button>


</div>


</div>


</Modal>

)

}