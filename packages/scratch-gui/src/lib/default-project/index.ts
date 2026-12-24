import projectData from './project-data';
import {TranslatorFunction} from '../../gui-config';


import popWav from '!arraybuffer-loader!./83a9787d4cb6f3b7632b4ddfebf74367.wav?';
import meowWav from '!arraybuffer-loader!./83c36d806dc92327b9e7049a565c6bff.wav?';
import backdrop from '!raw-loader!./cd21514d0531fdffb22204e0ec5ed84a.svg?';
// import costume1 from '!raw-loader!./bcf454acf82e4504149f7ffe07081dbc.svg?';
// import costume2 from '!raw-loader!./0fb9be3e8397c983338cb71dc84d0b25.svg?';
import roboratchwalk1 from '!raw-loader!./roboratch-walk01-red.svg?';
import roboratchwalk2 from '!raw-loader!./roboratch-walk02-red.svg?';
import roboratchwalk3 from '!raw-loader!./roboratch-walk03-red.svg?';
import roboratch4 from '!raw-loader!./roboratch-red.svg?';
import costume2 from '!raw-loader!./0fb9be3e8397c983338cb71dc84d0b25.svg?';


declare function require (path: 'fastestsmallesttextencoderdecoder'): {TextEncoder: typeof TextEncoder};

const defaultProject = (translator?: TranslatorFunction) => {
    let _TextEncoder: typeof TextEncoder;
    if (typeof TextEncoder === 'undefined') {
        _TextEncoder = require('fastestsmallesttextencoderdecoder').TextEncoder;
    } else {
        _TextEncoder = TextEncoder;
    }
    const encoder = new _TextEncoder();

    const projectJson = projectData(translator);
    return [{
        // TODO: This is weird - the ids are annotated by scratch-storage to be strigns, but
        //       this one is an int. May have implications on checking with `!` and in conditions,
        //       so leaving it as is for now.
        id: 0,
        assetType: 'Project',
        dataFormat: 'JSON',
        data: JSON.stringify(projectJson)
    }, {
        id: '83a9787d4cb6f3b7632b4ddfebf74367',
        assetType: 'Sound',
        dataFormat: 'WAV',
        data: new Uint8Array(popWav)
    }, {
        id: '83c36d806dc92327b9e7049a565c6bff',
        assetType: 'Sound',
        dataFormat: 'WAV',
        data: new Uint8Array(meowWav)
    }, {
        id: 'cd21514d0531fdffb22204e0ec5ed84a',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(backdrop)
    }, {
        id: '486d8e736a517877e6f1c862a61aa509',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(roboratchwalk1)
    }, {
        id: 'a21d391408f76ee7224908beaea664c3',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(roboratchwalk2)
    }, {
        id: 'ce8525a836041da2212ce59c0f59d3b4',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(roboratchwalk3)
    }, {
        id: '532dfd4fa56ecda3ab4a860bf3b363cc',
        assetType: 'ImageVector',
        dataFormat: 'SVG',
        data: encoder.encode(roboratch4)
    }
    ];
};

export default defaultProject;
